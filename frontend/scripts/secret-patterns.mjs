/** 값은 출력하지 않고 종류만 알린다. 모든 비밀 값을 찾아내지는 못하는 마지막 확인 장치다. */
const PATTERNS = {
  '토스 시크릿 키': /\b(?:test|live)_g?sk_[A-Za-z0-9]{10,}/,
  '슬랙 토큰이나 웹훅': /\bxox[abeprs]-[A-Za-z0-9-]{10,}|hooks\.slack\.com\/services\/\w/,
  'AWS 액세스 키': /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/,
  '깃허브 토큰': /\b(?:gh[oprsu]_[A-Za-z0-9]{30,}|github_pat_\w{30,})/,
  '개인 키': /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  '로그인 토큰': /\beyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{10,}/,
};

export function findSecrets(text) {
  return Object.entries(PATTERNS)
    .filter(([, pattern]) => pattern.test(text))
    .map(([name]) => `${name}로 보이는 값이 있다.`);
}
