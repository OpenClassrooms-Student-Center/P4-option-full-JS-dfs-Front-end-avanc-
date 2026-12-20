"use client";

import { useActionState, useId, useState } from "react";
import {
  saveComment,
  deleteComment,
  type CommentActionState,
} from "@/actions/comments";
import type { Comment, Task } from "@/types/api";
import Button from "@/components/ui/Button";

const initialState: CommentActionState = {
  success: false,
  message: "",
};

type CommentEditorProps = {
  task: Task;
  comment?: Comment;
  onSaved?: () => void;
  onCancel?: () => void;
};

/** Formulaire commun de création et de modification. */
function CommentEditor({
  task,
  comment,
  onSaved,
  onCancel,
}: CommentEditorProps) {
  const id = useId();
  const [content, setContent] = useState(comment?.content ?? "");

  const [state, formAction, isPending] = useActionState(
    async (_previousState: CommentActionState, formData: FormData) => {
      const result = await saveComment(
        task.projectId,
        task.id,
        comment?.id ?? null,
        formData
      );

      if (result.success) {
        setContent("");
        onSaved?.();
      }

      return result;
    },
    initialState
  );

  return (
    <form action={formAction} className="space-y-3">
      <label htmlFor={id} className="block text-sm font-medium">
        {comment ? "Modifier le commentaire" : "Ajouter un commentaire"}
      </label>

      <textarea
        id={id}
        name="content"
        rows={3}
        maxLength={2000}
        required
        value={content}
        onChange={(event) => setContent(event.target.value)}
        className="w-full rounded-md border border-field-border
          bg-surface p-3 text-sm"
      />

      {state.message && (
        <p
          role={state.success ? "status" : "alert"}
          className={`text-sm ${
            state.success ? "text-green-700" : "text-red-700"
          }`}
        >
          {state.message}
        </p>
      )}

      <Button
        type="submit"
        disabled={isPending || !content.trim()}
      >
        {isPending
          ? "Enregistrement..."
          : comment
            ? "Enregistrer"
            : "Publier"}
      </Button>

      {onCancel && (
        <button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="cursor-pointer text-sm text-muted underline"
        >
          Annuler
        </button>
      )}
    </form>
  );
}

/** Affiche un commentaire et les actions autorisées. */
function CommentItem({
  task,
  comment,
  currentUserId,
  isAdmin,
}: {
  task: Task;
  comment: Comment;
  currentUserId: string;
  isAdmin: boolean;
}) {
  const [editing, setEditing] = useState(false);

  const [state, formAction, isPending] = useActionState(
    deleteComment.bind(
      null,
      task.projectId,
      task.id,
      comment.id
    ),
    initialState
  );

  const isAuthor = comment.authorId === currentUserId;
  const canDelete = isAuthor || isAdmin;

  const date = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Paris",
  }).format(new Date(comment.createdAt));

  return (
    <li className="space-y-3 rounded-md bg-canvas p-4">
      <div>
        <p className="text-sm font-semibold">
          {comment.author.name || comment.author.email}
        </p>

        <time
          dateTime={comment.createdAt}
          className="text-xs text-muted"
        >
          {date}
        </time>

        {comment.updatedAt !== comment.createdAt && (
          <span className="ml-2 text-xs text-muted">
            (modifié)
          </span>
        )}
      </div>

      {editing ? (
        <CommentEditor
          task={task}
          comment={comment}
          onSaved={() => setEditing(false)}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <>
          <p className="whitespace-pre-wrap wrap-break-words text-sm">
            {comment.content}
          </p>

          <div className="flex flex-wrap gap-4">
            {isAuthor && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="cursor-pointer text-sm
                  text-abricot-link underline"
              >
                Modifier
              </button>
            )}

            {canDelete && (
              <form
                action={formAction}
                onSubmit={(event) => {
                  if (!window.confirm("Supprimer ce commentaire ?")) {
                    event.preventDefault();
                  }
                }}
              >
                <button
                  type="submit"
                  disabled={isPending}
                  className="cursor-pointer text-sm
                    text-red-700 underline disabled:opacity-50"
                >
                  {isPending ? "Suppression..." : "Supprimer"}
                </button>

                {!state.success && state.message && (
                  <p role="alert" className="text-sm text-red-700">
                    {state.message}
                  </p>
                )}
              </form>
            )}
          </div>
        </>
      )}
    </li>
  );
}

/** Liste des commentaires et formulaire de publication. */
export default function TaskComments({
  task,
  currentUserId,
  isAdmin,
}: {
  task: Task;
  currentUserId: string;
  isAdmin: boolean;
}) {
  return (
    <section className="space-y-5">
      <h3 className="font-semibold">
        Commentaires ({task.comments.length})
      </h3>

      {task.comments.length === 0 ? (
        <p className="text-sm text-muted">
          Aucun commentaire.
        </p>
      ) : (
        <ul className="space-y-3">
          {task.comments.map((comment) => (
            <CommentItem
              key={comment.id}
              task={task}
              comment={comment}
              currentUserId={currentUserId}
              isAdmin={isAdmin}
            />
          ))}
        </ul>
      )}

      <CommentEditor task={task} />
    </section>
  );
}