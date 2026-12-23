// The app icon: a flask on a violet tile. Maskable icons keep the drawing inside the safe zone.
export const iconSvg = (maskable) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<rect width="512" height="512" rx="${maskable ? 0 : 112}" fill="#6a4ce2"/>
<g transform="translate(256 262) scale(${maskable ? 0.72 : 0.9}) translate(-256 -262)">
<g fill="none" stroke="#fff" stroke-width="30" stroke-linecap="round" stroke-linejoin="round">
<path d="M196 92h120M214 92v118L120 380a28 28 0 0 0 25 42h222a28 28 0 0 0 25-42L298 210V92"/>
<path d="M160 318h192"/>
</g>
<g fill="#fff"><circle cx="226" cy="368" r="16"/><circle cx="290" cy="386" r="11"/></g>
</g>
</svg>`;
