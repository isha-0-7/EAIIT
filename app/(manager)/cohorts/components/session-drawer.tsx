"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { NumberField, SelectField, TextareaField, TextField } from "@/components/data-entry/field";
import { Notice } from "@/components/feedback/notice";
import { Drawer, DrawerBody, DrawerCancel, DrawerFooter, DrawerForm, DrawerHeader } from "@/components/layouts/drawer";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/types";
import { TEXT_LIMITS } from "@/lib/constants/limits";
import { addDays, toDay, toTime } from "@/lib/utils/format";
import { sessionForm, type CohortSession, type SessionForm } from "@/lib/validations/cohort";

import { useSaveSession } from "../data/queries";

const MODES = [
  { value: "online", label: "Online" },
  { value: "in_person", label: "In person" },
];

interface SessionDrawerProps {
  open: boolean;
  cohortId: string;
  /** Leave out to schedule a new session. */
  session?: CohortSession | undefined;
  onClose: () => void;
}

export function SessionDrawer({ open, session, onClose, cohortId }: SessionDrawerProps) {
  return (
    <Drawer open={open} onOpenChange={(next) => !next && onClose()}>
      <DrawerHeader title={session ? "Edit session" : "Schedule a session"} description="Everyone in the cohort gets a notification, and sees it on their home page." />
      <SessionFields key={session?.id} cohortId={cohortId} session={session} onDone={onClose} />
    </Drawer>
  );
}

function getDefaults(session: CohortSession | undefined): SessionForm {
  if (!session) {
    return { title: "", date: toDay(addDays(new Date(), 1)), time: "10:00", minutes: 60, mode: "online", place: "", notes: "" };
  }
  const { title, startsAt, minutes, mode, place, notes } = session;

  return { title, date: toDay(new Date(startsAt)), time: toTime(new Date(startsAt)), minutes, mode, place, notes };
}

function SessionFields({ cohortId, session, onDone }: { cohortId: string; session: CohortSession | undefined; onDone: () => void }) {
  const save = useSaveSession();
  const { register, control, handleSubmit, formState } = useForm<SessionForm>({ resolver: zodResolver(sessionForm), defaultValues: getDefaults(session) });
  const isOnline = useWatch({ control, name: "mode" }) === "online";
  const { errors } = formState;

  return (
    <DrawerForm
      onSubmit={handleSubmit(({ date, time, ...input }) =>
        save.mutate({ ...input, startsAt: new Date(`${date}T${time}`).toISOString(), cohortId, sessionId: session?.id ?? null }, {
          onSuccess: () => {
            onDone();
            toast.success(session ? "Session saved" : "Session scheduled");
          },
        }),
      )}
    >
      <DrawerBody>
        {save.isError ? <Notice tone="critical">{getErrorMessage(save.error)}</Notice> : null}
        <TextField label="Title" isRequired error={errors.title?.message} {...register("title")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Date" isRequired type="date" min={toDay(new Date())} error={errors.date?.message} {...register("date")} />
          <TextField label="Start time" isRequired type="time" error={errors.time?.message} {...register("time")} />
          <Controller control={control} name="minutes" render={({ field }) => <NumberField label="Length in minutes" min={5} max={480} value={field.value} onChange={field.onChange} />} />
          <Controller control={control} name="mode" render={({ field }) => <SelectField label="Type" options={MODES} value={field.value} onChange={field.onChange} />} />
        </div>
        <TextField
          label={isOnline ? "Meeting link" : "Place"}
          isRequired
          type={isOnline ? "url" : "text"}
          maxLength={isOnline ? TEXT_LIMITS.url : TEXT_LIMITS.place}
          placeholder={isOnline ? "https://" : "Room or address"}
          error={errors.place?.message}
          {...register("place")}
        />
        <TextareaField label="Notes" hint="What to prepare or bring" rows={3} maxLength={TEXT_LIMITS.notes} error={errors.notes?.message} {...register("notes")} />
      </DrawerBody>
      <DrawerFooter>
        <DrawerCancel />
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Saving…" : session ? "Save changes" : "Schedule session"}
        </Button>
      </DrawerFooter>
    </DrawerForm>
  );
}
