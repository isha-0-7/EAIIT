import type { CourseContent, Question } from "@/lib/validations/course";
import { docFromText } from "@/lib/utils/rich-doc";

interface CourseTemplate {
  title: string;
  description: string;
  category: string;
  passMark: number;
  modules: [title: string, lessons: [title: string, minutes: number, text: string][]][];
  /** The first option is the right one; seeding rotates the order. */
  questions: [prompt: string, options: string[], explanation: string][];
}

export const COURSE_TEMPLATES: CourseTemplate[] = [
  {
    title: "Anti-money laundering essentials",
    description:
      "Recognize suspicious activity, carry out customer due diligence, and report concerns the right way.",
    category: "Compliance",
    passMark: 80,
    modules: [
      ["Why it matters", [
        ["What money laundering is", 6, "Money laundering disguises the origin of criminal money so that it looks legitimate. Financial firms are a natural target because they move money at scale.\n## The three stages\n1. Placement: cash enters the financial system.\n2. Layering: transfers and conversions hide the trail.\n3. Integration: the money returns as apparently clean assets.\n! A single transaction rarely looks criminal. Patterns across accounts and time are what give it away."],
        ["Your personal responsibility", 5, "Everyone who deals with customers or their money has a duty to notice and report. The duty is personal: you can't assume that a colleague has already done it.\n## What we expect from you\n- Complete due diligence before opening an account.\n- Keep customer records accurate.\n- Report a suspicion on the day you form it.\n> If you would struggle to explain a transaction to an auditor, report it."],
      ]],
      ["Know your customer", [
        ["Customer due diligence", 8, "Due diligence answers three questions: who is this customer, who really owns the money, and does the activity fit?\n## Standard checks\n- Verify identity against a reliable document.\n- Identify anyone who owns 25% or more of a business.\n- Record the purpose of the account.\n## When to do more\nUse enhanced checks for politically exposed people, for complex ownership structures, and for customers in high-risk countries."],
        ["Monitoring over time", 6, "Checks at account opening go stale. Compare activity with the profile you recorded, and refresh the profile when circumstances change.\n- Review high-risk customers every year.\n- Review standard customers every three years.\n! A sudden change in volume, country or counterparty is a reason to look again."],
      ]],
      ["Spot it and report it", [
        ["Red flags", 7, "Learn the signals that most often lead to a genuine report.\n- Several deposits just below the reporting threshold.\n- Money that arrives and leaves on the same day.\n- A customer who is reluctant to explain the source of funds.\n- Payments from unrelated third parties.\nOne signal is a reason to ask a question. Several together are a reason to report."],
        ["Making a report", 6, "Send your concern to the Money Laundering Reporting Officer through the internal form. Describe what you saw, when, and why it is unusual.\n## Do not tip off\nNever tell the customer that you made a report, and never hint at it. Tipping off is a criminal offence.\n! Continue to serve the customer normally unless the reporting officer tells you otherwise."],
      ]],
    ],
    questions: [
      ["Which stage of laundering uses many transfers to hide the trail?", ["Layering", "Placement", "Integration", "Verification"], "Layering separates the money from its source through transfers and conversions."],
      ["When should you report a suspicion?", ["On the day you form it", "At the end of the month", "Once you have proof", "After asking the customer"], "You need a suspicion, not proof, and you should report it on the same day."],
      ["At what level of ownership must you identify a business owner?", ["25% or more", "5% or more", "51% or more", "Only sole owners"], "Anyone who owns 25% or more is a beneficial owner."],
      ["A customer asks whether you reported their account. What do you do?", ["Avoid confirming anything and tell the reporting officer", "Confirm it honestly", "Say you'll withdraw the report", "Close the account at once"], "Confirming a report is tipping off, which is an offence."],
      ["Which of these is the strongest red flag?", ["Repeated deposits just under the threshold", "A monthly salary payment", "A change of address", "A request for a new card"], "Splitting deposits to stay under a threshold is called structuring."],
    ],
  },
  {
    title: "Information security for everyone",
    description:
      "Protect customer data and your own accounts with habits that take seconds and prevent most incidents.",
    category: "Information security",
    passMark: 75,
    modules: [
      ["Protect your accounts", [
        ["Passwords and MFA", 5, "Most break-ins start with a stolen or reused password. Two habits stop nearly all of them.\n- Use the password manager to create a different password for every account.\n- Turn on multi-factor authentication wherever it is offered.\n! IT will never ask for your password or a sign-in code. Anyone who does is an attacker."],
        ["Spotting phishing", 7, "Phishing messages create urgency so that you act before you think.\n## Check three things\n1. The full sender address, not only the name.\n2. Where the link really goes. Hover over it, or press and hold on a phone.\n3. Whether you expected the message.\nReport suspicious messages with the button in your mail app, even if you already clicked."],
      ]],
      ["Handle data safely", [
        ["Classifying information", 6, "We use three labels, and each has clear handling rules.\n- Public: approved for anyone.\n- Internal: for employees only.\n- Confidential: customer and personal data, shared only with people who need it.\nWhen you are unsure, treat information as confidential."],
        ["Sharing and storing files", 5, "Share a link to the approved document store instead of attaching a file. A link can be withdrawn; an attachment can't.\n- Check who already has access to the folder.\n- Set an expiry date for people outside the company.\n- Never move customer data to a personal account or device."],
      ]],
    ],
    questions: [
      ["Someone from IT phones and asks for your sign-in code. What do you do?", ["Refuse, and report the call", "Give the code", "Email the code instead", "Ask them to call back"], "IT never asks for passwords or codes."],
      ["What is the safest way to share a confidential file?", ["A link with restricted access", "An email attachment", "A personal cloud drive", "A messaging app"], "Access to a link can be limited and withdrawn."],
      ["You clicked a suspicious link. What comes first?", ["Report it straight away", "Wait to see what happens", "Delete the message", "Restart your computer"], "Early reports let the security team limit the damage."],
      ["You don't know how to classify a document. How do you treat it?", ["As confidential", "As public", "As internal", "As unclassified"], "Start with the strictest handling until you know."],
    ],
  },
  {
    title: "Preventing harassment at work",
    description:
      "Understand what harassment looks like, how to step in safely, and where to get confidential help.",
    category: "People and culture",
    passMark: 80,
    modules: [
      ["Understand the policy", [
        ["What counts as harassment", 7, "Harassment is unwelcome behavior that affects someone's dignity or creates a hostile place to work. Impact matters more than intent.\n- Comments, jokes or images about a person's body or identity.\n- Repeated invitations after someone has said no.\n- Threatening consequences for refusing.\n! It counts wherever work happens, including chat, video calls, travel and social events."],
        ["Rights and responsibilities", 5, "Everyone has the right to work without harassment. Managers have an additional duty to act on what they see, even when nobody complains."],
      ]],
      ["Take action", [
        ["Stepping in as a bystander", 6, "You don't have to confront anyone to help. Choose the option that feels safe.\n- Distract: interrupt the situation.\n- Delegate: bring in someone with authority.\n- Check in: ask the person afterwards what they need.\n> Silence is easily read as approval."],
        ["Reporting and support", 5, "You can report to the Internal Committee, to HR or to any manager. Reports are confidential, and retaliation is prohibited.\nThe committee responds within seven days and completes an inquiry within ninety."],
      ]],
    ],
    questions: [
      ["What matters most in deciding whether behavior is harassment?", ["Its effect on the person", "The intent behind it", "Whether others laughed", "Whether it happened in the office"], "The policy looks at impact, not intent."],
      ["A manager sees harassment, but nobody complains. What must they do?", ["Act on it", "Wait for a complaint", "Ignore it", "Mention it at the next review"], "Managers have a duty to act on what they see."],
      ["Which of these is a safe way to step in?", ["Interrupt, then check in with the person", "Record it and share the video", "Argue in public", "Leave quietly"], "Distracting and checking in both help without adding risk."],
    ],
  },
  {
    title: "Handling customer complaints",
    description:
      "Turn a frustrated customer into a loyal one with a clear, consistent way to listen, resolve and follow up.",
    category: "Customer service",
    passMark: 70,
    modules: [
      ["Listen and acknowledge", [
        ["The first two minutes", 5, "Customers decide quickly whether you are on their side. Let them finish before you respond.\n1. Listen without interrupting.\n2. Repeat the problem in your own words.\n3. Say what happens next.\n! Apologize for the experience, even while the cause is still unclear."],
      ]],
      ["Resolve and record", [
        ["Finding a fair outcome", 7, "Offer a solution that fixes the problem and restores trust. Explain your reasoning, and give a choice where you can.\nIf the solution is outside your authority, hand the case over with a full summary so that the customer never has to repeat the story."],
        ["Logging the complaint", 4, "Record every complaint, including those that you resolved immediately. Patterns only appear when the small ones are logged too.\n- What happened, in the customer's words.\n- What you agreed.\n- When you will follow up."],
      ]],
    ],
    questions: [
      ["What should you do first?", ["Listen without interrupting", "Offer a refund", "Explain the policy", "Transfer the call"], "People need to feel heard before they accept a solution."],
      ["Which complaints should you log?", ["All of them", "Only unresolved ones", "Only written ones", "Only serious ones"], "Small complaints reveal patterns."],
      ["What makes a handover good?", ["A full summary for the next person", "A quick transfer", "A new case number", "An apology email"], "The customer shouldn't have to repeat the story."],
    ],
  },
  {
    title: "Fire safety and evacuation",
    description:
      "Know how to prevent a fire, raise the alarm, and get everyone out in under three minutes.",
    category: "Health and safety",
    passMark: 80,
    modules: [
      ["Prevent", [
        ["Common causes of fire", 4, "Most workplace fires start with something ordinary.\n- Overloaded sockets and damaged cables.\n- Paper and packaging stored near heat.\n- Blocked ventilation on equipment.\nReport a hazard on the day you see it."],
      ]],
      ["Respond", [
        ["Raising the alarm", 4, "If you discover a fire, use the nearest call point first. Then call the emergency number from a safe place.\n! Only use an extinguisher if you are trained, the fire is small, and your exit is clear."],
        ["Getting out", 5, "Leave by the nearest safe exit, and close doors behind you.\n1. Leave your belongings.\n2. Use the stairs, never the lift.\n3. Go to the assembly point and report to the fire warden.\nStay there until the warden says that it is safe to return."],
      ]],
    ],
    questions: [
      ["You discover a fire. What do you do first?", ["Raise the alarm", "Collect your laptop", "Find your manager", "Open the windows"], "The alarm protects everyone at once."],
      ["When may you use an extinguisher?", ["When you're trained, the fire is small and the exit is clear", "Always", "Never", "When no one is watching"], "All three conditions must be true."],
      ["Where do you go after leaving the building?", ["The assembly point", "Your car", "The nearest café", "Back inside for others"], "Wardens account for people at the assembly point."],
    ],
  },
  {
    title: "Data privacy under the DPDP Act",
    description:
      "Apply India's Digital Personal Data Protection Act to the customer and employee data you handle every day.",
    category: "Compliance",
    passMark: 80,
    modules: [
      ["The essentials", [
        ["Personal data and consent", 7, "Personal data is any data about a person who can be identified by it. Collect it only for a clear purpose that the person has agreed to.\n## Valid consent\n- Free, specific and informed.\n- Given through a clear action.\n- As easy to withdraw as to give."],
        ["People's rights", 6, "People can ask what data we hold, correct it, and have it erased when it is no longer needed.\nSend every request to the privacy team on the same day. The response clock starts when the request arrives, not when it reaches the right person."],
      ]],
      ["Daily practice", [
        ["Collect less, keep it shorter", 5, "The safest data is the data that you never collected.\n- Ask only for what the purpose needs.\n- Delete exports when you finish.\n- Follow the retention schedule."],
        ["When something goes wrong", 5, "A breach includes loss, unauthorized access and accidental disclosure. An email to the wrong person counts.\n! Report it to the privacy team immediately. Don't investigate on your own first."],
      ]],
    ],
    questions: [
      ["Which consent is valid?", ["A box that the person ticks", "A box that is ticked in advance", "Silence", "Continued use of the site"], "Consent needs a clear action by the person."],
      ["An email with customer data goes to the wrong person. Is it a breach?", ["Yes, report it immediately", "No, if they delete it", "Only if they complain", "Only with bank details"], "Accidental disclosure is a breach."],
      ["A customer asks you to erase their data. What do you do?", ["Send the request to the privacy team today", "Delete the record yourself", "Ask them to write a letter", "Explain that it isn't possible"], "The privacy team confirms what must be kept and responds in time."],
    ],
  },
  {
    title: "Giving useful feedback",
    description:
      "Prepare and deliver feedback that people can act on, whether it's praise or a difficult message.",
    category: "People and culture",
    passMark: 70,
    modules: [
      ["Prepare", [
        ["Describe what you observed", 5, "Useful feedback describes a situation, a behavior and its effect. It leaves out guesses about character or motive.\n> In yesterday's review you answered for Meera twice. She stopped contributing after that."],
      ]],
      ["Deliver", [
        ["Having the conversation", 6, "Give feedback soon, in private, and with time to talk.\n1. Say what you observed.\n2. Ask for their view.\n3. Agree on one change.\nPraise works in the same way. Be specific about what was good and why it helped."],
      ]],
    ],
    questions: [
      ["What belongs in useful feedback?", ["Situation, behavior and effect", "Personality traits", "Comparisons with others", "Assumed motives"], "Observable facts are easier to accept and act on."],
      ["When is the best time to give feedback?", ["Soon after the event", "At the annual review", "In the team meeting", "After several repeats"], "Details are fresh, and a small correction is still enough."],
      ["How many changes should you agree on?", ["One", "Three", "Five", "As many as possible"], "One clear change is more likely to happen."],
    ],
  },
  {
    title: "Vendor risk management",
    description:
      "Assess suppliers before you sign, and keep watching the risks for as long as you work together.",
    category: "Operations",
    passMark: 75,
    modules: [
      ["Before you sign", [
        ["Sizing the risk", 6, "Start with what the vendor will touch: customer data, money, or a critical process.\n- High risk: a full assessment and sign-off by security.\n- Medium risk: a questionnaire and a contract review.\n- Low risk: standard terms."],
        ["Contract essentials", 6, "Check that the contract covers security standards, breach notification, the right to audit, and what happens to our data at the end."],
      ]],
      ["During the relationship", [
        ["Reviews and exit", 5, "Review high-risk vendors every year, and after any incident. Keep an exit plan that names an alternative and a realistic timeline."],
      ]],
    ],
    questions: [
      ["What decides a vendor's risk level?", ["What they will touch", "Their size", "Their price", "Their location"], "Access to data, money or critical processes drives the risk."],
      ["How often do you review high-risk vendors?", ["Every year and after incidents", "Every five years", "Only at renewal", "Never"], "Risk changes during the relationship."],
      ["What must a contract say about data?", ["What happens to it at the end", "Nothing", "That the vendor owns it", "That it is public"], "Return or deletion has to be agreed in advance."],
    ],
  },
];

export function buildContent(template: CourseTemplate, prefix: string): CourseContent {
  return {
    title: template.title,
    description: template.description,
    category: template.category,
    thumbnailAssetId: null, coverTemplate: null, certificateTemplate: "marker", certificateTemplateId: null,
    modules: template.modules.map(([title, lessons], m) => ({
      id: `${prefix}-m${m + 1}`,
      title,
      lessons: lessons.map(([lessonTitle, minutes, text], l) => ({
        id: `${prefix}-m${m + 1}-l${l + 1}`,
        title: lessonTitle,
        minutes,
        doc: docFromText(text),
        activity: { type: "page" },
      })),
    })),
    quiz: {
      instructions:
        "Choose the best answer to each question. You can change your answers until you submit.",
      passMark: template.passMark,
      questions: template.questions.map(([prompt, options, explanation], q): Question => {
        const items = options.map((text, o) => ({ id: `o${o + 1}`, text }));
        const shift = (q * 3 + 1) % items.length;

        return {
          id: `${prefix}-q${q + 1}`,
          prompt,
          options: [...items.slice(shift), ...items.slice(0, shift)],
          correctOptionId: "o1",
          explanation,
        };
      }),
    },
  };
}
