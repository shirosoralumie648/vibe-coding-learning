import { Banner, Card, Empty, Image, Tag } from '@douyinfe/semi-ui';
import { MOOD_PRESETS } from '../magic/magicWordsConfig';
import type { ImageGeneratedEvent, LineGeneratedEvent } from '../services/sse';

type RunInsightsPanelProps = {
  poemLines: LineGeneratedEvent[];
  imageCards: ImageGeneratedEvent[];
  shareUrl: string | null;
  aiMessages: string[];
};

export function RunInsightsPanel({
  poemLines,
  imageCards,
  shareUrl,
  aiMessages,
}: RunInsightsPanelProps) {
  return (
    <section className="insights-column" aria-label="Run telemetry">
      <div className="insights-heading">
        <h2>Run telemetry</h2>
        <p>
          Generated poetry, artwork, links, and service feedback for the active
          run.
        </p>
      </div>

      {aiMessages.map((message, index) => (
        <Banner
          key={`${message}-${index}`}
          fullMode={false}
          bordered
          type="danger"
          title="Run service issue"
          description={message}
        />
      ))}

      <Card title="Poem stream">
        {poemLines.length === 0 ? (
          <Empty
            title="No poem lines yet"
            description="Start a run to begin the generated poem stream."
          />
        ) : (
          <ul className="telemetry-list">
            {poemLines.map((line) => (
              <li key={line.id} className="telemetry-item">
                <div className="telemetry-item-header">
                  <strong>{`#${line.eventIndex}`}</strong>
                  {line.mood ? <Tag>{MOOD_PRESETS[line.mood].label}</Tag> : null}
                </div>
                <p>{line.lineText}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Generated artwork">
        {imageCards.length === 0 ? (
          <Empty
            title="No artwork generated yet"
            description="Generated artwork appears every 3 words."
          />
        ) : (
          <div className="art-grid">
            {imageCards.map((card) => (
              <article key={card.id} className="art-card">
                <Image
                  preview={false}
                  src={card.imageUrl}
                  alt={`AI art ${card.toEventIndex}`}
                  style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover' }}
                />
                <div className="art-card-body">
                  <span>{`Words ${card.fromEventIndex}-${card.toEventIndex}`}</span>
                  {card.mood ? <Tag>{MOOD_PRESETS[card.mood].label}</Tag> : null}
                </div>
              </article>
            ))}
          </div>
        )}
      </Card>

      {shareUrl ? (
        <Card title="Share run">
          <a href={shareUrl} className="share-link">
            {shareUrl}
          </a>
        </Card>
      ) : null}
    </section>
  );
}
