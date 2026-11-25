import { generalFaqs } from "../data/site";
import Icon from "./Icon";
import styles from "./Explore.module.css";

export default function Faq({ items = generalFaqs, compact = false }) {
  return (
    <section
      className={`${styles.faq} ${compact ? styles.faqCompact : "container section"}`}
      aria-labelledby={compact ? "product-faq-title" : "faq-title"}
    >
      <div>
        <span className="eyebrow">BOLEH TANYA DULU</span>
        <h2 id={compact ? "product-faq-title" : "faq-title"}>
          Sedikit tanya,
          <br />
          <em>lebih mengenal.</em>
        </h2>
        {!compact && (
          <p>
            Kami kumpulkan beberapa hal
            <br />
            yang mungkin ingin kamu tahu.
          </p>
        )}
      </div>
      <div className={styles.faqList}>
        {items.map((item) => (
          <details key={item.question}>
            <summary>
              {item.question}
              <Icon name="plus" size={19} />
            </summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
