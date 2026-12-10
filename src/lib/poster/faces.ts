/**
 * 화면에 그린 캐릭터 SVG(지금 꾸미기 그대로)를 캔버스에 그릴 이미지로 바꾼다.
 * SVG 를 이미지로 따로 열면 CSS 변수가 안 풀리므로 var(--x) 를 지금 값으로 바꿔 넣는다.
 */
export async function svgToImage(svg: SVGSVGElement, px = 640): Promise<HTMLImageElement> {
  const root = getComputedStyle(document.documentElement);
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(px));
  clone.setAttribute("height", String(px));
  clone.removeAttribute("class");
  const markup = new XMLSerializer().serializeToString(clone).replace(/var\(--([a-z0-9-]+)\)/g, (_, name: string) => root.getPropertyValue(`--${name}`).trim() || "none");
  const url = URL.createObjectURL(new Blob([markup], { type: "image/svg+xml" }));
  try {
    const img = new Image();
    img.decoding = "async";
    await new Promise<void>((ok, fail) => {
      img.onload = () => ok();
      img.onerror = () => fail(new Error("캐릭터 그림을 못 읽었어요"));
      img.src = url;
    });
    return img;
  } finally {
    // 그린 뒤에도 쓸 수 있게 조금 뒤에 놓아 준다
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
}
