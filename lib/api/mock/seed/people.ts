import { DEMO_JOIN_CODE } from "@/lib/constants/demo";
import type { Organization } from "@/lib/validations/organization";

export const ORGANIZATIONS: (Omit<Organization, "createdAt"> & { ageDays: number; domain: string })[] = [
  { id: "org_sahyadri", name: "Sahyadri Finance", industry: "Banking and finance", contactName: "Rohan Mehta", contactEmail: "rohan.mehta@sahyadri.example", status: "active", ageDays: 170, aiCostCap: 250, aiTokenCap: 5_000_000, alertPercent: null, joinCode: DEMO_JOIN_CODE, domain: "sahyadri.example" },
  { id: "org_kaveri", name: "Kaveri Health Network", industry: "Healthcare", contactName: "Leela Menon", contactEmail: "leela.menon@kaveri.example", status: "active", ageDays: 120, aiCostCap: 180, aiTokenCap: 4_000_000, alertPercent: null, joinCode: "KAVE-4H7M", domain: "kaveri.example" },
  { id: "org_larkfield", name: "Larkfield Manufacturing", industry: "Manufacturing", contactName: "Tom Ashworth", contactEmail: "tom.ashworth@larkfield.example", status: "active", ageDays: 85, aiCostCap: 100, aiTokenCap: 2_000_000, alertPercent: null, joinCode: "LARK-9T3W", domain: "larkfield.example" },
  { id: "org_blueharbour", name: "Blue Harbour Academy", industry: "Training provider", contactName: "Nadia Khan", contactEmail: "nadia.khan@blueharbour.example", status: "active", ageDays: 30, aiCostCap: 150, aiTokenCap: 3_000_000, alertPercent: null, joinCode: "BLUE-6R8K", domain: "blueharbour.example" },
  { id: "org_peregrine", name: "Peregrine Retail Group", industry: "Retail", contactName: "Marcus Bell", contactEmail: "marcus.bell@peregrine.example", status: "suspended", ageDays: 150, aiCostCap: 100, aiTokenCap: 2_000_000, alertPercent: null, joinCode: "PERE-2X5N", domain: "peregrine.example" },
];

export const LEARNER_NAMES = [
  "Arjun Iyer", "Meera Joshi", "Kabir Singh", "Ananya Das", "Vikram Shetty",
  "Fatima Sheikh", "Neha Kapoor", "Joel Fernandes", "Ishita Bose", "Rahul Verma",
  "Divya Pillai", "Sanjay Patil", "Grace Dsouza", "Imran Qureshi", "Kavya Reddy",
  "Manish Gupta", "Lakshmi Narayan", "Omar Farooq", "Pooja Deshpande", "Nikhil Jain",
  "Tara Krishnan", "Aditya Rane", "Sneha Kulkarni", "Harish Rao",
];

export const OTHER_NAMES = [
  "Emma Hughes", "Farhan Ali", "Olivia Reed", "Suresh Babu", "Chloe Martin",
  "Deepa Nambiar", "Liam Carter", "Reena Thomas", "Yusuf Demir", "Asha George",
  "Ben Walker", "Gita Raman", "Hannah Price", "Irfan Malik", "Julia Novak",
];
