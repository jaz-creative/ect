import { cn } from "@/lib/utils";
import { urlFor } from "@/lib/sanity";
import { getHeadlines, isConfigured } from "@/lib/weblink";
import EctLink, { Href } from "./EctLink";
import MxeneLayers from "./MxeneLayers";

// Renderers for the ECT section types (studio/schemas/sections/ect.js). The
// markup follows design/approved-build/index.html class for class, so the
// design's CSS (app/styles/ect.css) applies unchanged.

const BAND = { white: "", paper: "band", sky: "band-sky", dark: "band-dark" };

function Band({ band, anchor, tight, className, children }) {
  return (
    <section
      id={anchor || undefined}
      className={cn(
        "ect-section",
        BAND[band] || "",
        tight && "tight",
        className,
      )}
    >
      {children}
    </section>
  );
}

function Head({ heading, lede, aside }) {
  if (!heading && !lede && !aside) return null;
  return (
    <div className="head">
      {heading && <h2>{heading}</h2>}
      {lede && <p className="lede">{lede}</p>}
      {aside}
    </div>
  );
}

function Links({ links, onDark, className = "actions", style }) {
  if (!links?.length) return null;
  return (
    <div className={className} style={style}>
      {links.map((l) => (
        <EctLink key={l._key || l.href} link={l} onDark={onDark} />
      ))}
    </div>
  );
}

// "18 November 2026" from "2026-11-18", fixed to en-AU and UTC so the server
// and browser agree.
const longDate = (iso) =>
  iso
    ? new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-AU", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      })
    : "";

export function EctHero({ heading, lede, links, caption, pulse }) {
  return (
    <section className="hero">
      <div className="wrap">
        <h1>{heading}</h1>
        {lede && <p className="lede">{lede}</p>}
        <Links links={links} />
      </div>
      <figure
        className="layers wrap"
        aria-describedby={caption ? "layers-cap" : undefined}
      >
        <MxeneLayers />
        {caption && (
          <figcaption id="layers-cap" className="small">
            {caption}
          </figcaption>
        )}
      </figure>
      {pulse?.text && (
        <div className="pulse-strip">
          <div className="wrap">
            {pulse.date && (
              <time dateTime={pulse.date}>{longDate(pulse.date)}</time>
            )}
            <span>{pulse.text}</span>
            {pulse.link?.href && (
              <Href className="textlink" href={pulse.link.href}>
                {pulse.link.label}
              </Href>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export function EctApps({ band, anchor, heading, lede, apps }) {
  return (
    <Band band={band} anchor={anchor}>
      <div className="wrap">
        <Head heading={heading} lede={lede} />
        <div className="apps">
          {apps?.map((app) => (
            <div
              key={app._key}
              className={cn("app", app.variant === "pf" ? "app-pf" : "app-mx")}
            >
              <h3>{app.title}</h3>
              {app.tag && <p className="tag">{app.tag}</p>}
              {app.body && <p>{app.body}</p>}
              {app.points?.length > 0 && (
                <ul>
                  {app.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              )}
              {app.links?.length > 0 && (
                <div className="push">
                  {app.links.map((l) => (
                    <Href
                      key={l._key || l.href}
                      className="textlink"
                      href={l.href}
                    >
                      {l.label}
                    </Href>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </Band>
  );
}

export function EctSteps({ band, anchor, heading, lede, steps, links }) {
  return (
    <Band band={band} anchor={anchor}>
      <div className="wrap">
        <Head heading={heading} lede={lede} />
        <ol className="platform-line">
          {steps?.map((s) => (
            <li key={s._key} className={s.variant === "pf" ? "pf" : undefined}>
              <span className="k">{s.title}</span>
              {s.text}
            </li>
          ))}
        </ol>
        {links?.length > 0 && (
          <p className="actions">
            {links.map((l) => (
              <EctLink key={l._key || l.href} link={l} />
            ))}
          </p>
        )}
      </div>
    </Band>
  );
}

export function EctFigures({
  band,
  anchor,
  heading,
  lede,
  links,
  variant,
  rows,
  note,
}) {
  return (
    <Band band={band} anchor={anchor}>
      <div className="wrap split">
        <div>
          <h2>{heading}</h2>
          {lede && (
            <p className="lede" style={{ marginTop: 20 }}>
              {lede}
            </p>
          )}
          <Links links={links} />
        </div>
        <div>
          <table className={cn("sheet", variant === "pf" && "pf")}>
            <thead>
              <tr>
                <th>Figure</th>
                <th>What it means</th>
                <th className="src">Source</th>
              </tr>
            </thead>
            <tbody>
              {rows?.map((r) => (
                <tr key={r._key}>
                  <td className="v">{r.value}</td>
                  <td>{r.meaning}</td>
                  <td className="src">{r.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {note && (
            <p className="small" style={{ marginTop: 12 }}>
              {note}
            </p>
          )}
        </div>
      </div>
    </Band>
  );
}

export function EctTimeline({
  band,
  anchor,
  heading,
  lede,
  image,
  caption,
  variant,
  items,
}) {
  return (
    <Band band={band} anchor={anchor}>
      <div className="wrap split">
        <div>
          <h2>{heading}</h2>
          {lede && (
            <p className="lede" style={{ marginTop: 20 }}>
              {lede}
            </p>
          )}
          {image?.asset && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className="photo std"
              style={{ marginTop: 32 }}
              src={urlFor(image)
                .width(1200)
                .height(900)
                .fit("crop")
                .auto("format")
                .url()}
              alt={image.alt || ""}
              width={1200}
              height={900}
              loading="lazy"
            />
          )}
          {caption && <p className="cap">{caption}</p>}
        </div>
        <ol className={cn("timeline", variant === "pf" && "pf")}>
          {items?.map((m) => (
            <li key={m._key} className={m.status === "next" ? "next" : "done"}>
              {m.status === "next" ? (
                <span className="when">{m.when || "Next"}</span>
              ) : (
                m.when && <time>{m.when}</time>
              )}
              <h3>{m.title}</h3>
              {m.text && <p>{m.text}</p>}
            </li>
          ))}
        </ol>
      </div>
    </Band>
  );
}

export function EctChain({ band, anchor, heading, items }) {
  return (
    <Band band={band} anchor={anchor}>
      <div className="wrap">
        <Head heading={heading} />
        <div className="chain">
          {items?.map((p) => (
            <div key={p._key}>
              <p className="who">{p.who}</p>
              {p.what && <p className="what">{p.what}</p>}
              {p.text && <p>{p.text}</p>}
            </div>
          ))}
        </div>
      </div>
    </Band>
  );
}

const shortDate = (iso) =>
  new Date(iso).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Australia/Sydney",
  });

// Live from WebLink. ECT is ASX-listed, so there is no sample data: until the
// feed is configured (WEBLINK_BASE_URL), or if it fails, this says so plainly
// instead of showing invented announcements.
export async function EctAnnouncements({
  band,
  anchor,
  heading,
  count = 3,
  link,
}) {
  let items = [];
  if (isConfigured()) {
    try {
      items = (
        await getHeadlines({ page: 1, perPage: Math.max(count, 1) })
      ).items.slice(0, count);
    } catch (err) {
      console.error("[EctAnnouncements]", err.message);
    }
  }
  return (
    <Band band={band} anchor={anchor} tight>
      <div className="wrap">
        <Head
          heading={heading}
          aside={
            link?.href && (
              <Href className="textlink" href={link.href}>
                {link.label}
              </Href>
            )
          }
        />
        {items.length > 0 ? (
          <ul className="ann">
            {items.map((a) => (
              <li key={a.sendGuid}>
                <time dateTime={a.date}>{shortDate(a.date)}</time>
                <span className="t">{a.headline}</span>
                {a.localPath && (
                  <a
                    href={a.localPath}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    PDF
                  </a>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty-note">
            Announcements are not available right now. See ECT&rsquo;s
            announcements on{" "}
            <a
              href="https://www.asx.com.au/markets/trade-our-cash-market/announcements.ect"
              target="_blank"
              rel="noopener noreferrer"
            >
              the ASX website
            </a>
            .
          </p>
        )}
      </div>
    </Band>
  );
}

export function EctCta({ band = "dark", anchor, heading, links }) {
  return (
    <Band band={band} anchor={anchor}>
      <div className="wrap cta">
        <h2>{heading}</h2>
        <Links links={links} onDark={band === "dark"} style={{ margin: 0 }} />
      </div>
    </Band>
  );
}

export const ECT_SECTIONS = {
  ectHero: EctHero,
  ectApps: EctApps,
  ectSteps: EctSteps,
  ectFigures: EctFigures,
  ectTimeline: EctTimeline,
  ectChain: EctChain,
  ectAnnouncements: EctAnnouncements,
  ectCta: EctCta,
};
