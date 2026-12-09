import { Link } from 'react-router-dom';
import { equipments } from '../data/equipments.js';
import { catByKey } from '../data/categories.js';

const WHATSAPP = '237699899891';

// À quoi sert chaque famille d'appareils
const familles = [
  { cat: 'station', titre: 'Station totale', img: 'leica-ts07',
    texte: "Mesure à la fois les angles et les distances vers un prisme ou directement sur une surface. C'est l'outil de base pour lever un terrain point par point et pour implanter un bâtiment (placer sur le sol les points du plan).",
    usages: ['Levé de terrain', 'Implantation de bâtiments', 'Contrôle d\'ouvrages'] },
  { cat: 'gnss', titre: 'Récepteur GNSS (GPS)', img: 'leica-gs18-t',
    texte: "Calcule sa position grâce aux satellites (GPS, Galileo, GLONASS…). En mode RTK, avec une base ou un réseau de correction, on obtient une précision au centimètre, sans avoir besoin de voir les autres points.",
    usages: ['Bornage et cadastre', 'Grands levés', 'Implantation de routes'] },
  { cat: 'niveau', titre: 'Niveau', img: 'leica-ls15',
    texte: "Mesure des différences de hauteur entre des points, grâce à une ligne de visée parfaitement horizontale et une mire graduée. Indispensable pour les pentes, les réseaux d'assainissement et le suivi des tassements.",
    usages: ['Nivellement', 'Pentes et réseaux', 'Suivi de tassements'] },
  { cat: 'drone', titre: 'Drone RTK', img: 'dji-matrice-350-rtk-p1',
    texte: "Survole le terrain et prend des centaines de photos géolocalisées. Un logiciel de photogrammétrie en tire une orthophoto, un modèle 3D et les courbes de niveau, sur des dizaines d'hectares en quelques heures.",
    usages: ['Orthophotos', 'Calcul de volumes', 'Inspection'] },
  { cat: 'laser', titre: 'Lasers & télémètres', img: 'leica-rugby-680',
    texte: "Le laser rotatif projette un plan horizontal ou en pente sur tout le chantier ; le laser lignes trace des repères à l'intérieur ; le télémètre mesure une distance d'un simple clic.",
    usages: ['Terrassement', 'Dallage', 'Second œuvre'] },
  { cat: 'accessoire', titre: 'Trépieds, prismes, mires', img: 'trepied-leica-gst20-9',
    texte: "Les accessoires font la précision : un trépied stable, un prisme bien centré et une mire droite évitent la plupart des erreurs de mesure.",
    usages: ['Stabilité', 'Visée', 'Lecture des hauteurs'] },
];

export default function Home() {
  const count = (cat) => equipments.filter((e) => e.category === cat).length;
  return (
    <>
      <section className="home-hero">
        <div className="container home-hero-grid">
          <div>
            <p className="eyebrow">Yaoundé · Cameroun</p>
            <h1>Le bon instrument de mesure, contrôlé et prêt pour votre chantier.</h1>
            <p className="lead">TERRA-MÈTRE vend et loue du matériel de topographie aux géomètres, bureaux d'études et entreprises du BTP. Chaque appareil passe au banc de calibrage avant de partir.</p>
            <div className="cta-row">
              <Link className="btn" to="/catalogue">Voir le catalogue</Link>
              <a className="btn ghost" href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">WhatsApp : 699 89 98 91</a>
            </div>
          </div>
          <img className="hero-photo" src="./images/site/chantier.webp" alt="Niveau Leica sur un chantier" />
        </div>
      </section>

      <section className="container band" id="entreprise">
        <div className="two-col">
          <div>
            <h2>Qui sommes-nous ?</h2>
            <p>TERRA-MÈTRE est une entreprise camerounaise spécialisée dans le <b>matériel topographique</b>. Nous accompagnons les professionnels de la mesure, du petit chantier de bâtiment au grand projet routier.</p>
            <ul className="checks">
              <li><b>Vente</b> d'appareils neufs et d'occasion contrôlés, avec garantie ou support.</li>
              <li><b>Location</b> à la journée, avec remises dégressives : -10 % dès 4 jours, -20 % dès 8 jours, -30 % dès 22 jours.</li>
              <li><b>Calibrage</b> au banc avec certificat et fiche de précision pour chaque appareil.</li>
              <li><b>Conseil et prise en main</b> sur site, livraison partout au Cameroun.</li>
            </ul>
          </div>
          <div className="stats">
            <div><strong>{equipments.length}</strong><span>modèles au catalogue</span></div>
            <div><strong>6</strong><span>familles d'appareils</span></div>
            <div><strong>DJI · Leica · Topcon · Trimble</strong><span>marques suivies</span></div>
            <div><strong>24 h</strong><span>délai de réponse aux devis</span></div>
          </div>
        </div>
      </section>

      <section className="band alt">
        <div className="container two-col">
          <img className="side-photo" src="./images/site/trepied.webp" alt="Trépied de topographie" />
          <div>
            <h2>La topographie, c'est quoi ?</h2>
            <p>La topographie est la science qui <b>mesure et représente le terrain</b> : sa forme, son relief et tout ce qui s'y trouve (bâtiments, routes, cours d'eau, limites de parcelles).</p>
            <p>Le topographe relève des points avec leurs coordonnées (X, Y) et leur altitude (Z). Ces points servent à dessiner des <b>plans</b>, calculer des <b>surfaces et volumes</b>, et à <b>implanter</b> les projets, c'est-à-dire reporter sur le terrain ce qui a été dessiné au bureau.</p>
            <p>On la retrouve partout : bornage et titres fonciers, construction de bâtiments, routes et ponts, mines et carrières, agriculture, urbanisme.</p>
          </div>
        </div>
      </section>

      <section className="container band">
        <h2>À quoi sert chaque appareil ?</h2>
        <div className="familles">
          {familles.map((f) => (
            <article key={f.cat} className="famille">
              <img src={`./images/equipements/${f.img}.webp`} alt={f.titre} />
              <div>
                <h3>{f.titre}</h3>
                <p>{f.texte}</p>
                <ul className="pills">{f.usages.map((u) => <li key={u}>{u}</li>)}</ul>
                <Link to={`/catalogue/${catByKey(f.cat).slug}`}>Voir les {count(f.cat)} modèles →</Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="band cta-band">
        <div className="container two-col">
          <div>
            <h2>Un projet ? On vous aide à choisir.</h2>
            <p>Dites-nous ce que vous devez mesurer, la surface et la précision voulue : nous vous proposons le bon matériel, à l'achat ou à la location.</p>
            <a className="btn" href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">Écrire sur WhatsApp</a>
          </div>
          <img className="side-photo" src="./images/site/drone-vol.webp" alt="Drone en vol" />
        </div>
      </section>
    </>
  );
}
