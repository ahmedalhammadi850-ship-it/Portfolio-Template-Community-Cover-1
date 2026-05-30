import { Card, CardContent } from "@/components/ui/card";

const coverImage = {
  alt: "Figma cover",
  src: "/figmaAssets/figma-cover-1920x960-1.png",
};

export const Cover = (): JSX.Element => {
  return (
    <main className="flex min-h-screen w-full items-center justify-center overflow-hidden bg-white">
      <section aria-label="Portfolio template cover" className="w-full">
        <Card className="h-auto w-full rounded-none border-0 bg-transparent shadow-none">
          <CardContent className="p-0">
            <img
              className="block h-auto w-full object-cover"
              alt={coverImage.alt}
              src={coverImage.src}
            />
          </CardContent>
        </Card>
      </section>
    </main>
  );
};
