import React from "react";

interface CollectionHeroProps {
  title: string;
  subtitle: string;
}

export default function CollectionHero({ title, subtitle }: CollectionHeroProps) {
  return (
    <div className="tf-page-title">
      <div className="container-full">
        <h1 className="heading text-center">{title}</h1>
        <p className="text-center text-2 text_black-2 mt_5">{subtitle}</p>
      </div>
    </div>
  );
}
