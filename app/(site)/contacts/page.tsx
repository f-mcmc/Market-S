import type { Metadata } from "next";
import Link from "next/link";
import { ConsultSection } from "@/components/contacts/ConsultSection";
import { ContactPlaces } from "@/components/contacts/ContactPlaces";
import { ContactRegions } from "@/components/contacts/ContactRegions";
import { ContactsMapCard } from "@/components/contacts/ContactsMapCard";
import { contentApi, getErrorMessage } from "@/lib/store/api";
import { serverQuery } from "@/lib/store/server";
import styles from "./contacts.module.css";

export const metadata: Metadata = {
  title: "Контакты — BuildMart",
  description:
    "Контакты демо-магазина BuildMart: адрес, телефоны и часы работы приведены для примера.",
};

const FALLBACK_TITLE = "Контакты";

/** Хлебные крошки страницы — одни и те же в рабочем и в ошибочном состоянии. */
function ContactsBreadcrumbs({ title }: { title: string }) {
  return (
    <div className={styles.breadcrumbs}>
      <div className={styles.breadcrumbItem}>
        <Link href="/">BuildMart</Link>
      </div>
      <div className={styles.breadcrumbItem}>{title}</div>
    </div>
  );
}

export default async function ContactsPage() {
  // Контент страницы приходит из API layer (см. lib/store/api/contentApi.ts). Если он
  // недоступен — показываем ошибку вместо белого экрана, как на /about.
  const { data: content, error } = await serverQuery(contentApi.endpoints.getContactsPage.initiate());
  if (!content) {
    return (
      <div className={styles.fluidRoot}>
        <section className={styles.contacts}>
          <div className={styles.container}>
            <ContactsBreadcrumbs title={FALLBACK_TITLE} />
            <h1 className={`${styles.text48} ${styles.bold} ${styles.black2}`}>{FALLBACK_TITLE}</h1>
            <p className={`${styles.stateBox} ${styles.stateError}`}>
              {getErrorMessage(error, "Не удалось загрузить контакты. Попробуйте позже.")}
            </p>
          </div>
        </section>
      </div>
    );
  }

  const { title, map, card, departments, requisites, regions, consult } = content;

  return (
    <div className={styles.fluidRoot}>
      <section className={styles.contacts}>
        <div className={styles.container}>
          <ContactsBreadcrumbs title={title} />

          <h1 className={`${styles.text48} ${styles.bold} ${styles.black2}`}>{title}</h1>

          <ContactsMapCard map={map} card={card} />
          <ContactPlaces departments={departments} requisites={requisites} />
          <ContactRegions regions={regions} />
        </div>
      </section>

      <ConsultSection config={consult} />
    </div>
  );
}
