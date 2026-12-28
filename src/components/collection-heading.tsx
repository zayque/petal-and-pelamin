import { Img } from "./ui";

export function CollectionHeading({
  title,
  intro,
  image,
  number,
}: {
  title: string;
  intro: string;
  image: string;
  number: string;
}) {
  return (
    <div className="collection-heading">
      <div>
        <p className="atelier-label">Petal &amp; Pelamin &nbsp; / &nbsp; {number}</p>
        <h1>{title}</h1>
        <p>{intro}</p>
      </div>
      <div className="collection-portrait">
        <Img src={image} alt="" fill priority sizes="(min-width: 768px) 34vw, 100vw" className="object-cover" />
      </div>
    </div>
  );
}
