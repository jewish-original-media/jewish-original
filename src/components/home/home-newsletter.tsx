import styles from "@/app/home.module.css";

const BEEHIIV_FORM_ID = "86ad59ad-b558-4e71-8d14-05c57517d8aa";

export function HomeNewsletter() {
  return (
    <section
      className={`${styles.band} ${styles.newsletter}`}
      aria-labelledby="home-newsletter"
    >
      <div className={`${styles.bandInner} ${styles.newsletterInner}`}>
        <div>
          <p className={styles.sectionLabel}>Newsletter</p>
          <h2 className={styles.newsletterTitle} id="home-newsletter">
            Stay close to the story.
          </h2>
          <p className={styles.newsletterCopy}>
            Jewish history, culture, and original voices, delivered to your
            inbox. Join the list for updates from Jewish Original.
          </p>
        </div>
        <iframe
          className={styles.newsletterFrame}
          src={`https://subscribe-forms.beehiiv.com/${BEEHIIV_FORM_ID}`}
          title="Subscribe to the Jewish Original newsletter"
          loading="lazy"
          scrolling="no"
        />
      </div>
    </section>
  );
}
