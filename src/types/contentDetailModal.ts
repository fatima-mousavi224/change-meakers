export type ContentDetailModalContent = {
  title: string;
  image?: string;
  imageAlt?: string;
  imageScale?: "default" | "large";
  imageContainerClassName?: string;
  imageClassName?: string;
  contentSpacingClassName?: string;
  paragraphs: string[];
};
