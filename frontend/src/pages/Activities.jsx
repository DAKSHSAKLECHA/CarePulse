import { Link } from "react-router-dom";
import { Activity, ArrowRight, ArrowUpRight, CalendarDays, FileText, LayoutDashboard } from "lucide-react";

const resourceGroups = [
  {
    title: "Everyday health",
    resources: [
      {
        title: "Emotional wellbeing",
        publisher: "National Institutes of Health",
        description: "A toolkit covering stress, resilience and staying connected with others.",
        href: "https://www.nih.gov/health-information/your-healthiest-self-wellness-toolkits/emotional-wellness-toolkit",
      },
      {
        title: "Sleep and tiredness",
        publisher: "NHS",
        description: "Information about tiredness, sleep habits and where to find further support.",
        href: "https://www.nhs.uk/live-well/sleep-and-tiredness/",
      },
      {
        title: "Movement and exercise",
        publisher: "NHS",
        description: "Activity guides for different ages and abilities, including strength and flexibility.",
        href: "https://www.nhs.uk/live-well/exercise/",
      },
    ],
  },
  {
    title: "Understanding your care",
    resources: [
      {
        title: "Questions to ask at your appointment",
        publisher: "NHS",
        description: "A checklist for conversations about tests, treatments and what happens next.",
        href: "https://www.nhs.uk/nhs-services/gps/what-to-ask-your-doctor/",
      },
      {
        title: "Medicines A to Z",
        publisher: "NHS",
        description: "Look up a medicine to read about its uses, possible side effects and precautions.",
        href: "https://www.nhs.uk/medicines/",
      },
    ],
  },
];

export default function Activities() {
  const doctor = sessionStorage.getItem("role") === "doctor";
  const tools = doctor ? [
    { title: "Practice overview", description: "Review appointments and patient records.", href: "/doctor/dashboard", icon: LayoutDashboard },
    { title: "Practice tools", description: "Find the tools for your workspace.", href: "/services", icon: CalendarDays },
  ] : [
    { title: "Symptom journal", description: "Keep a note of changes and questions.", href: "/symptom", icon: Activity },
    { title: "Your documents", description: "Find the records for your next visit.", href: "/docUpload", icon: FileText },
    { title: "Appointments", description: "Check your appointment requests.", href: "/my-appointments", icon: CalendarDays },
  ];

  return (
    <div className="cp-page cp-resources">
      <div className="cp-container">
        <header className="cp-page-heading">
          <p className="cp-eyebrow">Information &amp; preparation</p>
          <h1>Health resources</h1>
          <p>Reading from public health organisations, for everyday questions and conversations with your doctor.</p>
        </header>

        <div className="cp-resource-layout">
          <div>
            {resourceGroups.map(group => (
              <section className="cp-service-group cp-resource-group" key={group.title} aria-label={group.title}>
                <h2>{group.title}</h2>
                <div className="cp-resource-list">
                  {group.resources.map(resource => (
                    <a className="cp-resource-row" href={resource.href} key={resource.href} target="_blank" rel="noopener noreferrer">
                      <div>
                        <p className="cp-resource-publisher">{resource.publisher}</p>
                        <h3>{resource.title}</h3>
                        <p className="cp-resource-description">{resource.description}</p>
                      </div>
                      <ArrowUpRight size={18} strokeWidth={1.6} aria-hidden="true" />
                      <span className="sr-only">Opens in a new tab</span>
                    </a>
                  ))}
                </div>
              </section>
            ))}
            <p className="cp-resource-footnote">Links open the publisher&apos;s website. These guides provide general information; your clinician can help you understand what applies to your care.</p>
          </div>

          <aside className="cp-resource-sidebar" aria-label="CarePulse tools">
            <div className="cp-resource-tools">
              <h2>{doctor ? "Your workspace" : "Keep your records together"}</h2>
              <p>{doctor ? "Return to your day-to-day practice tools." : "Use CarePulse to keep your notes and documents ready for a conversation."}</p>
              <nav aria-label="Related care tools">
                {tools.map(({ title, description, href, icon: Icon }) => (
                  <Link to={href} key={href} className="cp-resource-tool">
                    <Icon size={19} strokeWidth={1.6} aria-hidden="true" />
                    <span><strong>{title}</strong><span>{description}</span></span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                ))}
              </nav>
            </div>
            <p className="cp-resource-access">Resources are free to read without a CarePulse account. Personal record tools require sign-in.</p>
          </aside>
        </div>
      </div>
    </div>
  );
}
