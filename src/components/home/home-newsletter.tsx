import styles from "@/app/home.module.css";

const BEEHIIV_FORM_ID = "f72626a4-1683-4409-ba6f-5b85a2c17a71";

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
