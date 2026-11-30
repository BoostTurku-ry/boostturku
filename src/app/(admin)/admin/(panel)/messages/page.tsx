import { CheckmarkCircle02Icon, Delete02Icon, InboxIcon, MailReply01Icon } from "@hugeicons/core-free-icons";
import type { Metadata } from "next";
import { Suspense } from "react";
import { SubmitButton } from "@/components/admin/FormButtons";
import { AdminHeader, Avatar, Card, Empty, Icon, Skeleton, Tabs, buttonClass, formatDateTime, formatRelative } from "@/components/admin/ui";
import { deleteMessage, setMessageStatus } from "@/lib/admin/actions";
import { listMessages } from "@/lib/admin/data";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Messages" };

type Params = PageProps<"/admin/messages">["searchParams"];

export default function MessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  return (
    <>
      <AdminHeader title="Messages" intro="From the contact form. Reply by email, then mark the message as handled. Messages are deleted after 12 months." />
      <Suspense fallback={<Skeleton rows={4} />}>
        <Messages searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Messages({ searchParams }: { searchParams: Params }) {
  const raw = (await searchParams).status;
  const status = raw === "handled" || raw === "all" ? raw : "new";
  const messages = await listMessages(status);

  return (
    <div className="space-y-4">
      <Tabs
        current={status}
        items={[
          { key: "new", label: "New", href: "/admin/messages" },
          { key: "handled", label: "Handled", href: "/admin/messages?status=handled" },
          { key: "all", label: "All", href: "/admin/messages?status=all" },
        ]}
      />
      {messages.length ? (
        <ul className="space-y-3">
          {messages.map((m) => {
            const isNew = m.status === "new";
            return (
              <li key={m.id}>
                <Card className={cn("relative overflow-hidden", !isNew && "bg-panel/70")}>
                  {isNew && <span aria-hidden className="absolute inset-y-0 left-0 w-[3px] bg-boost" />}
                  <div className="flex gap-4 px-5 py-4">
                    <Avatar name={m.name} className="hidden sm:grid" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <p className="min-w-0 text-sm">
                          <span className="font-medium text-ink">{m.name}</span> <span className="text-ink-muted">{m.email}</span>
                        </p>
                        <time dateTime={m.created_at} title={formatDateTime(m.created_at)} className="text-xs text-ink-muted">
                          {formatRelative(m.created_at)}
                        </time>
                      </div>
                      <div className="mt-1.5 flex items-center gap-2">
                        <span className="rounded-md bg-ink/[0.06] px-2 py-0.5 text-xs font-medium text-ink-soft">{m.topic}</span>
                        {!isNew && (
                          <span className="inline-flex items-center gap-1 text-xs text-good">
                            <Icon icon={CheckmarkCircle02Icon} size={14} /> Handled
                          </span>
                        )}
                      </div>
                      <p className={cn("mt-3 max-w-3xl text-sm leading-relaxed whitespace-pre-line", isNew ? "text-ink" : "text-ink-soft")}>{m.message}</p>
                      <div className="mt-4 flex flex-wrap items-center gap-1.5">
                        <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.topic}`)}`} className={buttonClass(isNew ? "primary" : "secondary", "sm")}>
                          <Icon icon={MailReply01Icon} />
                          Reply
                        </a>
                        <form action={setMessageStatus}>
                          <input type="hidden" name="id" value={m.id} />
                          <input type="hidden" name="status" value={isNew ? "handled" : "new"} />
                          <SubmitButton>{isNew ? "Mark as handled" : "Mark as new"}</SubmitButton>
                        </form>
                        <form action={deleteMessage} className="ml-auto">
                          <input type="hidden" name="id" value={m.id} />
                          <SubmitButton variant="ghost" size="icon" label="Delete message" confirm="Delete this message permanently?" className="text-ink-muted hover:bg-boost-soft hover:text-boost">
                            <Icon icon={Delete02Icon} />
                          </SubmitButton>
                        </form>
                      </div>
                    </div>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      ) : (
        <Card>
          <Empty icon={InboxIcon} title={status === "new" ? "You're all caught up" : "Nothing here"}>
            {status === "new" ? "New messages from the contact form show up here." : "No messages in this view."}
          </Empty>
        </Card>
      )}
    </div>
  );
}
