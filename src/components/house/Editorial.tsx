import { ArrowDown, ArrowUpRight, ArrowLeft, MoveHorizontal } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { destinations } from "@/lib/house-world";
import { company, projects, sceneFeatures, serviceFeatures } from "@/lib/house-content";
import { useDestination } from "./HouseExperience";

export function Home() {
  return (
    <div className="journey">
      <section className="hero">
        <div>
          <p className="kicker">MAKE Ehituspartner</p>
          <h1>
            Vundamendist
            <br />
            võtmeteni.
          </h1>
          <p>Ehitame uut. Renoveerime olemasolevat.</p>
          <Link className="action" to="/" hash="maja">
            Avasta maja <ArrowDown size={18} />
          </Link>
        </div>
      </section>
      <section id="maja">
        <HouseInfo />
      </section>
      <section>
        <Contact />
      </section>
    </div>
  );
}
function Facts() {
  return (
    <dl>
      {[
        ["2018", "Asutatud"],
        ["20+ aastat", "Ehituskogemust"],
        ["2 aastat", "Garantii töödele"],
      ].map(([value, label]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
export function HouseInfo() {
  return (
    <article className="overview">
      <p className="hint">
        <MoveHorizontal size={20} />
        Puuduta maja või pühi küljele
      </p>
      <p className="kicker">MAKE Ehituspartner</p>
      <h1>
        <span>
          Vundamendist
          <br />
          võtmeteni.
        </span>
        <span>Hästi ehitatud.</span>
      </h1>
      <p>MAKE Ehituspartner ehitab ja renoveerib eramuid ning teisi hooneid.</p>
      <Facts />
      <Link className="textlink" to="/tehtud-tood">
        Vaata tehtud töid <ArrowUpRight size={18} />
      </Link>
      <small>Maja on illustratsioon.</small>
    </article>
  );
}
export function Contact() {
  return (
    <article className="sheet contact">
      <p className="kicker">Kontakt</p>
      <h1>Räägime sinu projektist.</h1>
      <p>
        Helista või küsi pakkumist MAKE kontaktilehel. Lisa töö kirjeldus, objekti asukoht ja
        soovitud ajakava.
      </p>
      <div className="people">
        {company.people.map(({ name, tel }) => (
          <a key={tel} href={"tel:" + tel.replaceAll(" ", "")}>
            <span>{name}</span>
            {tel}
            <ArrowUpRight size={19} />
          </a>
        ))}
      </div>
      <a className="action" href={company.contact} target="_blank" rel="noreferrer">
        Ava MAKE kontaktileht <ArrowUpRight size={18} />
      </a>
      <Facts />
      <small>{company.name}</small>
    </article>
  );
}
const labels = {
  building: "Eramud",
  roof: "Katus",
  facade: "Fassaad",
  foundation: "Betoon",
  terrace: "Terrass",
  paving: "Sillutis",
  "exterior-facade": "Fassaad",
  walls: "Seinad",
  painting: "Maalritööd",
  details: "Detailid",
};
export function Service() {
  const { scene, feature } = useDestination();
  if (!scene || !feature) return null;
  const data = serviceFeatures[feature];
  return (
    <article className="sheet service">
      <p className="kicker">{destinations[scene].name}</p>
      <nav className="tabs" aria-label="Teenused">
        {sceneFeatures[scene]?.map((id) => (
          <Link
            key={id}
            to={destinations[scene].path}
            search={{ osa: id }}
            resetScroll={false}
            aria-current={id === feature ? "step" : false}
            data-part={id}
            data-selected={id === feature}
          >
            {labels[id]}
          </Link>
        ))}
      </nav>
      <div aria-live="polite">
        <h1>{data.title}</h1>
        <p>{data.description}</p>
        <Link className="action" to="/kontakt">
          Küsi pakkumist <ArrowUpRight size={18} />
        </Link>
        <h2>Tööde ulatus</h2>
        {data.services.map((s) => (
          <p key={s}>{s}</p>
        ))}
        <h2>Tehtud tööd</h2>
        {data.projectNumbers?.map((number) => (
          <Link className="related" to="/tehtud-tood" key={number} search={{ project: number }}>
            {projects[number - 1]?.title}
            <ArrowUpRight size={18} />
          </Link>
        )) ?? (
          <Link className="related" to="/tehtud-tood">
            Kõik projektid <ArrowUpRight size={18} />
          </Link>
        )}
      </div>
      <Link to="/maja" className="textlink">
        <ArrowLeft size={17} />
        Tagasi maja juurde
      </Link>
    </article>
  );
}
