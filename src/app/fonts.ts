import localFont from "next/font/local";

// Fontes guardadas no projeto (src/app/fonts): são os arquivos "latin" do Google
// Fonts, para o build não depender de baixá-los. Consumidas em globals.css.
export const inter = localFont({
  src: "./fonts/inter.woff2",
  weight: "400 900",
  variable: "--font-inter",
  display: "swap",
});

export const fraunces = localFont({
  src: [
    { path: "./fonts/fraunces.woff2", weight: "300 400", style: "normal" },
    { path: "./fonts/fraunces-italic.woff2", weight: "300 400", style: "italic" },
  ],
  variable: "--font-fraunces",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

export const jetbrainsMono = localFont({
  src: "./fonts/jetbrains-mono.woff2",
  weight: "400 500",
  variable: "--font-jetbrains",
  display: "swap",
});
