import type { Locale, FaqItem } from "../lib/commerce/types";
import { generalFaqs } from "../data/site";
import { englishFaqs } from "../data/products-en";
import Icon from "./Icon";
import styles from "./Explore.module.css";

export default function Faq({ items, compact = false, locale = "id" }: { items?: FaqItem[]; compact?: boolean; locale?: Locale }) {
  const en = locale === "en";
  const questions = items ?? (en ? englishFaqs : generalFaqs);
  return (
    <section
      className={`${styles.faq} ${compact ? styles.faqCompact : "container section"}`}
      aria-labelledby={compact ? "product-faq-title" : "faq-title"}
    >
      <div>
        <span className="eyebrow">{en ? "COMMON QUESTIONS" : "BOLEH TANYA DULU"}</span>
        <h2 id={compact ? "product-faq-title" : "faq-title"}>
          {en ? "A few answers" : "Sedikit tanya,"}
          <br />
          <em>{en ? "to get to know us." : "lebih mengenal."}</em>
        </h2>
        {!compact && (
          <p>
            {en ? "Things you may want to know about Tallownara." : "Kami kumpulkan beberapa hal yang mungkin ingin kamu tahu."}
          </p>
        )}
      </div>
      <div className={styles.faqList}>
        {questions.map((item) => (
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
