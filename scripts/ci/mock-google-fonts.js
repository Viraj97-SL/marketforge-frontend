// CI only, loaded through NEXT_FONT_GOOGLE_MOCKED_RESPONSES (Next's own test hook).
// Google Fonts sometimes returns font URLs without a file extension, which crashes
// Next 14's font loader and fails the build at random. Every font request gets this
// stub instead, so the build check depends only on our code.
const css = `
/* latin */
@font-face {
  font-family: 'CI stub';
  font-style: normal;
  font-weight: 400;
  src: local('Arial');
}
`;

module.exports = new Proxy({}, { get: () => css });
