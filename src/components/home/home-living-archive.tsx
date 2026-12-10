import Image from "next/image";
import Link from "next/link";

import { LIVING_ARCHIVE_OBJECTS } from "@/content/media/living-archive";

import styles from "@/app/home.module.css";

export function HomeLivingArchive() {
  return (
    <section
      className={`${styles.band} ${styles.livingArchiveScene}`}
      id="living-archive"
      aria-labelledby="home-living-archive"
      data-home-living-archive
    >
      <div className={`${styles.bandInner} ${styles.livingArchiveInner}`}>
        <header className={styles.livingArchiveIntroduction}>
          <p className={styles.sectionLabel}>A living archive</p>
          <h2 className={styles.livingArchiveTitle} id="home-living-archive">
            Dor l’dor.
            <br />
            Generation to generation,
            <br />
            still here.
          </h2>
          <p className={styles.livingArchiveDek}>
            Jewish life has always traveled: through languages, cities, rituals,
            arguments, and song. These are not museum pieces. They are real
            lives, carried forward and documented.
          </p>
          <div className={styles.livingArchiveInvitation}>
            <p>
              Three sourced objects open onto hundreds of histories, voices,
              people, and places.
            </p>
            <Link href="/explore">
              Enter the connected archive <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </header>

        <div className={styles.archiveCollage}>
          {LIVING_ARCHIVE_OBJECTS.map((object, index) => (
            <figure
              className={styles.archiveObject}
              data-archive-position={index + 1}
              key={object.id}
            >
              <div className={styles.archiveObjectImage}>
                <Image
                  alt={object.alt}
                  fill
                  sizes={
                    index === 0
                      ? "(max-width: 47.98rem) 88vw, 48vw"
                      : "(max-width: 47.98rem) 76vw, 31vw"
                  }
                  src={object.src}
                />
                <span className={styles.archiveObjectNumber} aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <figcaption className={styles.archiveObjectCaption}>
                <span className={styles.archiveObjectCommunity}>
                  {object.community}
                </span>
                <span className={styles.archiveObjectName}>{object.title}</span>
                <span>
                  {object.place} · {object.date}
                </span>
                <a href={object.sourcePageUrl} rel="noreferrer" target="_blank">
                  {object.creditLine} <span aria-hidden="true">↗</span>
                </a>
              </figcaption>
            </figure>
          ))}
        </div>

        <p className={styles.archiveContinuum} data-archive-continuum>
          <span>Samarkand</span>
          <span aria-hidden="true">↗</span>
          <span>New York</span>
          <span aria-hidden="true">↗</span>
          <span>Yemenite Jewish life</span>
          <span aria-hidden="true">↗</span>
          <span>Three records, many threads</span>
        </p>
      </div>
    </section>
  );
}
