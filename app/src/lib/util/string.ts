export function quoteRegExpPattern(s: any) {
	return String(s)
		.replace(/([-()[\]{}+?*.$^|,:#<!\\])/g, '\\$1') // eslint-disable-next-line
		.replace(/\x08/g, '\\x08');
}
export function escapeUnicode(s: string) {
	let ret = '';
	let code;

	for (let i = 0; i < s.length; i++) {
		code = s.charCodeAt(i);

		if (code < 128) {
			ret += s.charAt(i);
		} else {
			ret += '\\u' + ('0000' + code.toString(16)).substr(-4);
		}
	}

	return ret;
}
