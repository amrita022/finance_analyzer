import { TrendingUp, Mail, Phone, MapPin, Globe, MessageCircle, Camera } from "lucide-react";

const socialLinks = [
  { icon: Globe, label: "Website", href: "https://financeai.in" },
  { icon: MessageCircle, label: "Community", href: "#" },
  { icon: Camera, label: "Instagram", href: "https://instagram.com" },
];

const appLinks = [
  { text: "Dashboard", href: "/dashboard" },
  { text: "Add Expense", href: "/add-expense" },
  { text: "Insights", href: "/insights" },
  { text: "Budget Planner", href: "/budget" },
];

const helpLinks = [
  { text: "FAQs", href: "#" },
  { text: "Support", href: "#" },
  { text: "Privacy Policy", href: "#" },
  { text: "Terms of Service", href: "#" },
];

const contactInfo = [
  { icon: Mail, text: "support@financeai.in" },
  { icon: Phone, text: "+91 98765 43210" },
  { icon: MapPin, text: "Mumbai, Maharashtra, India" },
];

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/[0.06] bg-black/20 backdrop-blur-sm mt-16">
      <div className="max-w-6xl mx-auto px-6 pt-16 pb-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3 mb-12">

          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-lg bg-indigo-500/30 border border-indigo-400/30 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-indigo-400" />
              </div>
              <span className="text-white font-semibold text-lg">FinanceAI</span>
            </div>
            <p className="text-white/40 text-sm leading-relaxed max-w-xs">
              AI-powered expense tracking built for Indian college students. Log expenses, get smart insights, and save more every month.
            </p>
            <div className="flex gap-4 mt-6">
              {socialLinks.map(({ icon: Icon, label, href }) => (
                <a key={label} href={href}
                  className="w-8 h-8 rounded-lg bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-white/40 hover:text-indigo-400 hover:border-indigo-500/30 transition-all">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-2">
            <div>
              <p className="text-white/80 font-medium text-sm mb-5">App</p>
              <ul className="space-y-3">
                {appLinks.map(({ text, href }) => (
                  <li key={text}>
                    <a href={href} className="text-white/40 hover:text-white/70 text-sm transition-colors">
                      {text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-white/80 font-medium text-sm mb-5">Help</p>
              <ul className="space-y-3">
                {helpLinks.map(({ text, href }) => (
                  <li key={text}>
                    <a href={href} className="text-white/40 hover:text-white/70 text-sm transition-colors">
                      {text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-white/80 font-medium text-sm mb-5">Contact</p>
              <ul className="space-y-3">
                {contactInfo.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-start gap-2">
                    <Icon className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
                    <span className="text-white/40 text-sm">{text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="border-t border-white/[0.06] pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-white/25 text-xs">© 2025 FinanceAI. All rights reserved.</p>
          <p className="text-white/25 text-xs">Powered by AWS & Google Gemini</p>
        </div>
      </div>
    </footer>
  );
}
