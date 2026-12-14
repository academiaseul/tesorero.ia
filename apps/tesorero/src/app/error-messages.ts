import type { Dict } from "@/lib/i18n";

/** Copy for the 404 and error pages (not-found.tsx, error.tsx, global-error.tsx). */
export const ERROR_MESSAGES = {
  es: {
    homeLabel: "Volver al inicio",
    home: "Ir al inicio",
    notFound: {
      metaTitle: "Página no encontrada",
      eyebrow: "Error 404",
      title: "No encontramos esta página",
      lead: "Puede que el enlace esté incompleto o que la página ya no exista. Revisa la dirección o vuelve al inicio.",
      blog: "Ver el blog",
    },
    error: {
      eyebrow: "Algo salió mal",
      title: "No pudimos cargar esta página",
      lead: "Fue un problema de nuestro lado, no de tus datos. Vuelve a intentarlo en unos segundos.",
      retry: "Reintentar",
      ref: "Código de referencia",
    },
  },
  en: {
    homeLabel: "Back to home",
    home: "Go to home page",
    notFound: {
      metaTitle: "Page not found",
      eyebrow: "Error 404",
      title: "We couldn't find this page",
      lead: "The link may be incomplete, or the page may no longer exist. Check the address or go back to the home page.",
      blog: "Read the blog",
    },
    error: {
      eyebrow: "Something went wrong",
      title: "We couldn't load this page",
      lead: "The problem was on our side, not with your data. Please try again in a few seconds.",
      retry: "Try again",
      ref: "Reference code",
    },
  },
} satisfies Dict<{
  homeLabel: string;
  home: string;
  notFound: { metaTitle: string; eyebrow: string; title: string; lead: string; blog: string };
  error: { eyebrow: string; title: string; lead: string; retry: string; ref: string };
}>;
