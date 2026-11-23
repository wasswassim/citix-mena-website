/** Gilroy has no "²" (it would fall back to another font): draw it as a raised Gilroy "2" instead. */
export default function SquareUnits({ text }: { text: string }) {
  return text.split("²").map((part, i) => (
    <span key={i}>
      {i > 0 && <sup className="sq">2</sup>}
      {part}
    </span>
  ));
}
