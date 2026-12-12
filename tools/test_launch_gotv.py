"""desktop/launch-gotv: KataGo gets the graphics card (12.12.2026).

Chromium on Linux finds no graphics card for WebGPU without three switches;
KataGo then runs on the processor, 20 to 30 times slower (measured on an
RX 7600). Only where it was tried (AMD, driver amdgpu); GOTV_GPU=1/0 decides.
"""

import http.server
import os
import subprocess
import tempfile
import threading
import time
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SWITCHES = ["--enable-unsafe-webgpu", "--enable-features=Vulkan", "--use-angle=vulkan"]


class LaunchTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.home = temp.name
        # A local server that answers, so the script only starts the browser.
        self.server = http.server.ThreadingHTTPServer(
            ("127.0.0.1", 0), type("Quiet", (http.server.BaseHTTPRequestHandler,), {
                "do_GET": lambda handler: (handler.send_response(200), handler.end_headers()),
                "log_message": lambda *args: None,
            })
        )
        threading.Thread(target=self.server.serve_forever, daemon=True).start()
        self.addCleanup(self.server.server_close)
        self.addCleanup(self.server.shutdown)

    def browser_args(self, driver, **env):
        drm = os.path.join(self.home, "drm", "renderD128", "device")
        os.makedirs(drm)
        os.symlink("/somewhere/drivers/" + driver, os.path.join(drm, "driver"))
        out = os.path.join(self.home, "args")
        browser = os.path.join(self.home, "browser")
        with open(browser, "w") as fh:
            fh.write('#!/bin/sh\nprintf "%%s\\n" "$@" > "%s.new"; mv "%s.new" "%s"\n' % (out, out, out))
        os.chmod(browser, 0o755)
        subprocess.run(
            ["sh", os.path.join(ROOT, "desktop", "launch-gotv")],
            env={
                "PATH": os.environ["PATH"],
                "HOME": self.home,
                "GOTV_ROOT": ROOT,
                "GOTV_PORT": str(self.server.server_address[1]),
                "GOTV_BROWSER": browser,
                "GOTV_DRM_DIR": os.path.join(self.home, "drm"),
                **env,
            },
            check=True,
            timeout=20,
        )
        for _ in range(100):
            if os.path.exists(out):
                with open(out) as fh:
                    return fh.read().splitlines()
            time.sleep(0.05)
        self.fail("the browser was not started")

    def test_an_amd_card_is_used(self):
        args = self.browser_args("amdgpu")
        for switch in SWITCHES:
            self.assertIn(switch, args)
        self.assertTrue(any(arg.startswith("--app=http://127.0.0.1:") for arg in args))

    def test_an_untried_card_starts_as_before(self):
        args = self.browser_args("i915")
        for switch in SWITCHES:
            self.assertNotIn(switch, args)

    def test_gotv_gpu_switches_it_off(self):
        self.assertNotIn(SWITCHES[0], self.browser_args("amdgpu", GOTV_GPU="0"))

    def test_gotv_gpu_switches_it_on(self):
        self.assertIn(SWITCHES[0], self.browser_args("i915", GOTV_GPU="1"))


if __name__ == "__main__":
    unittest.main()
