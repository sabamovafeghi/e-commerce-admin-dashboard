const skinTones = ["#f6d7c3", "#edc4a0", "#d9a07d", "#b97850", "#8a5a3c"];
const hairTones = ["#2f1b12", "#5a3825", "#8a5c3d", "#d9c27a", "#101827", "#7f1d1d"];
const shirtTones = ["#2563eb", "#8b5cf6", "#0f766e", "#db2777", "#f97316", "#475569"];
const bgTones = ["#fde68a", "#bfdbfe", "#ddd6fe", "#a7f3d0", "#fecdd3", "#e5e7eb"];

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function maybe(value, alt) {
  return Math.random() > 0.5 ? value : alt;
}

export function generatePixelAvatar() {
  const skin = pick(skinTones);
  const hair = pick(hairTones);
  const shirt = pick(shirtTones);
  const background = pick(bgTones);
  const eye = "#0f172a";
  const mouth = maybe("#7c2d12", "#9a3412");
  const hairStyle = Math.floor(Math.random() * 4);
  const faceAccessory = Math.floor(Math.random() * 5);

  const hairBlocks = [
    `
      <rect x="28" y="14" width="72" height="18" fill="${hair}" />
      <rect x="20" y="22" width="18" height="34" fill="${hair}" />
      <rect x="90" y="22" width="18" height="30" fill="${hair}" />
    `,
    `
      <rect x="24" y="12" width="80" height="14" fill="${hair}" />
      <rect x="20" y="26" width="88" height="18" fill="${hair}" />
      <rect x="18" y="42" width="20" height="18" fill="${hair}" />
    `,
    `
      <rect x="26" y="16" width="76" height="16" fill="${hair}" />
      <rect x="22" y="30" width="24" height="22" fill="${hair}" />
      <rect x="82" y="30" width="24" height="22" fill="${hair}" />
      <rect x="46" y="12" width="34" height="10" fill="${hair}" />
    `,
    `
      <rect x="30" y="14" width="68" height="14" fill="${hair}" />
      <rect x="24" y="28" width="80" height="14" fill="${hair}" />
      <rect x="18" y="42" width="20" height="14" fill="${hair}" />
      <rect x="90" y="42" width="16" height="14" fill="${hair}" />
    `,
  ][hairStyle];

  const accessoryBlocks = [
    "",
    `<rect x="42" y="60" width="12" height="4" fill="#ffffff" opacity="0.9" /><rect x="72" y="60" width="12" height="4" fill="#ffffff" opacity="0.9" /><rect x="54" y="58" width="18" height="8" fill="#ffffff" opacity="0.7" />`,
    `<rect x="40" y="88" width="48" height="6" fill="${maybe("#4338ca", "#0369a1")}" opacity="0.9" />`,
    `<rect x="38" y="58" width="20" height="16" rx="4" fill="none" stroke="#ffffff" stroke-width="3" /><rect x="70" y="58" width="20" height="16" rx="4" fill="none" stroke="#ffffff" stroke-width="3" /><rect x="58" y="64" width="12" height="4" fill="#ffffff" />`,
    `<rect x="50" y="84" width="28" height="6" fill="#ffffff" opacity="0.85" />`,
  ][faceAccessory];

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" shape-rendering="crispEdges">
      <rect width="128" height="128" rx="28" fill="${background}" />
      <rect x="0" y="88" width="128" height="40" fill="${shirt}" />
      <rect x="36" y="96" width="56" height="20" fill="${maybe("#ffffff22", "#00000018")}" />
      <rect x="32" y="26" width="64" height="64" fill="${skin}" />
      <rect x="24" y="42" width="8" height="24" fill="${skin}" />
      <rect x="96" y="42" width="8" height="24" fill="${skin}" />
      ${hairBlocks}
      <rect x="46" y="56" width="8" height="8" fill="${eye}" />
      <rect x="74" y="56" width="8" height="8" fill="${eye}" />
      <rect x="54" y="78" width="20" height="6" fill="${mouth}" />
      <rect x="58" y="70" width="12" height="4" fill="#c08457" />
      ${accessoryBlocks}
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
