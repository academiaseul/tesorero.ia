import type { Post } from "../types";
import { queEsElF29 } from "./que-es-el-f29";
import { ivaDebitoYCreditoFiscal } from "./iva-debito-y-credito-fiscal";
import { retencionBoletasDeHonorarios2026 } from "./retencion-boletas-de-honorarios-2026";
import { inicioDeActividadesSii } from "./inicio-de-actividades-sii";

/** Every published post, newest first. Add a post: create its module and list it here. */
export const POSTS: readonly Post[] = [queEsElF29, ivaDebitoYCreditoFiscal, retencionBoletasDeHonorarios2026, inicioDeActividadesSii]
  .slice()
  .sort((a, b) => b.published.localeCompare(a.published) || a.slug.localeCompare(b.slug));

export const getPost = (slug: string) => POSTS.find((p) => p.slug === slug);
