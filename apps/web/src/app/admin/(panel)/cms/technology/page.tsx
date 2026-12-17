import {
  Badge,
  Notice,
  PageHeader,
  Table,
  Td,
  Th,
} from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin/auth";
import { FAMILY_TOOLS, SEMANTIC_ICON, SOFTWARE } from "@/lib/proto/software";

export const metadata = { title: "Technology library" };

/** Read-only register of every tool shown on training pages: which mark is used, its licence and where it appears. */
export default async function TechnologyLibrary() {
  await requireStaff("content.view");
  const usedIn = new Map<string, string[]>();
  for (const [family, { named, common }] of Object.entries(FAMILY_TOOLS)) {
    for (const id of [...named, ...common])
      usedIn.set(id, [...(usedIn.get(id) ?? []), family]);
  }
  const tools = Object.values(SOFTWARE).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  const pending = tools.filter((t) => !t.logo).length;
  return (
    <>
      <PageHeader
        title="Technology library"
        description="Every tool shown in “Tools & Technologies You’ll Explore”. Official marks come from the open Simple Icons collection (CC0); tools without an openly licensed mark show a professional icon and the full product name."
        crumbs={[
          { href: "/admin", label: "Dashboard" },
          { href: "/admin/cms", label: "Content Management System" },
        ]}
      />
      <div className="mb-4">
        <Notice
          kind="info"
          title={`${pending} tools are waiting for approved artwork`}
        >
          Logos are trademarks of their owners and identify software only. To
          use an official logo for a tool marked “icon”, send the approved file
          and its usage terms to the web team; it is added in{" "}
          <code>lib/proto/software.ts</code>. No logo is drawn or invented.
        </Notice>
      </div>
      <Table
        caption="Tools and their marks"
        head={
          <>
            <Th>Mark</Th>
            <Th>Tool</Th>
            <Th>Mark used</Th>
            <Th>Shown in training areas</Th>
            <Th>Purpose</Th>
          </>
        }
      >
        {tools.map((t) => (
          <tr key={t.id}>
            <Td>
              {t.logo ? (
                <>
                  <svg
                    viewBox="0 0 24 24"
                    width="28"
                    height="28"
                    aria-hidden="true"
                  >
                    <path d={t.logo.path} fill={`#${t.logo.hex}`} />
                  </svg>
                  <span className="sr-only">official mark</span>
                </>
              ) : (
                <span className="text-xs text-ink-muted">
                  icon: {SEMANTIC_ICON[t.id] ?? "database"}
                </span>
              )}
            </Td>
            <Td className="font-semibold text-brand-950">{t.name}</Td>
            <Td>
              {t.logo ? (
                <Badge
                  value="published"
                  label="official mark (CC0 collection)"
                />
              ) : (
                <Badge value="draft" label="semantic icon, artwork pending" />
              )}
            </Td>
            <Td className="text-xs">
              {(usedIn.get(t.id) ?? ["not listed"]).join(", ")}
            </Td>
            <Td className="text-xs text-ink-muted">{t.purpose}</Td>
          </tr>
        ))}
      </Table>
    </>
  );
}
