"use client";

import { Building2, UserPlus } from "lucide-react";
import Link from "next/link";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { MemberForm } from "./member-form";
import { OrganizationForm } from "./organization-form";

export function SignUpView() {
  return (
    <>
      <Tabs defaultValue="organization" className="gap-6">
        <TabsList aria-label="What do you want to do?" className="w-full">
          <TabsTrigger value="organization" className="max-sm:px-1.5"><Building2 aria-hidden /> New organization</TabsTrigger>
          <TabsTrigger value="member" className="max-sm:px-1.5"><UserPlus aria-hidden /> Join a team</TabsTrigger>
        </TabsList>
        <TabsContent value="organization"><OrganizationForm /></TabsContent>
        <TabsContent value="member"><MemberForm /></TabsContent>
      </Tabs>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-medium text-primary-ink underline underline-offset-4">Sign in</Link>
      </p>
    </>
  );
}
