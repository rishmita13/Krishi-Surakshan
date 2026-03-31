/**
 * Pass-through layout for result detail pages.
 * The main DashboardLayout is already provided by the parent results/layout.tsx.
 */
export default function ResultDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
