import { PageHeader } from "@tesorero/ui";
import { currentPeriod, getMe } from "@/lib/me";
import { Chat } from "./chat";

export const metadata = { title: "Asistente IA" };

export default async function Asistente() {
  const me = await getMe();
  return (
    <>
      <PageHeader eyebrow="Asistente IA" title="Pregúntale a tus números"
        description="Responde con las cifras de tu contabilidad. Lo que requiera criterio profesional lo deriva a tu contador." />
      <Chat period={currentPeriod(me)} firstName={me.user.full_name.split(" ")[0]} />
    </>
  );
}
