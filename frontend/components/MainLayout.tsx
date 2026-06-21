import type { ReactNode } from "react";

interface MainLayoutProps {
  sidebar: ReactNode;
  mainView: ReactNode;
  detailPanel: ReactNode;
  summaryPanel: ReactNode;
  reservationPanel: ReactNode;
  wiringPanel: ReactNode;
}

export function MainLayout({
  sidebar,
  mainView,
  detailPanel,
  summaryPanel,
  reservationPanel,
  wiringPanel,
}: MainLayoutProps) {
  return (
    <main className="main-layout">
      <aside className="layout-sidebar">{sidebar}</aside>
      <section className="layout-stage">{mainView}</section>
      <aside className="layout-detail">{detailPanel}</aside>
      <section className="layout-summary">{summaryPanel}</section>
      <section className="layout-bottom" aria-label="Reservation and wiring panels">
        {reservationPanel}
        {wiringPanel}
      </section>
    </main>
  );
}
