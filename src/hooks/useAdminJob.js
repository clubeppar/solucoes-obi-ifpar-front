import { useCallback, useEffect, useState } from "react";

import { useNotification } from "./useNotification";
import { invalidateNavTree } from "./useNavTree";

const POLL_MS = 2000;

export const JOB_LABELS = {
  update_urls: "Atualização de questões",
  download_zips: "Download de gabaritos",
  add_questions_by_link: "Adição de questões por link",
  clear_urls: "Recriação da lista",
};

const isAuthError = (err) => err?.status === 401 || err?.status === 403;

/**
 * Background jobs of the admin panel (the backend runs only one at a time).
 *
 * - `startJob(path, body)`: starts an operation (answer 202 with the job)
 * - `job`: the running job, or the last one (also found again after a reload)
 * - `busy`: whether a job is running
 *
 * While a job runs it is asked again every 2s; when it ends the navigation
 * tree cache is invalidated and a notification is shown.
 */
export function useAdminJob({ adminGet, adminPost }) {
  const { showNotification } = useNotification();

  const [job, setJob] = useState(null);
  // bumped to retry the polling after a network error
  const [retry, setRetry] = useState(0);

  const notifyEnd = useCallback(
    (finished) => {
      invalidateNavTree();
      const label = JOB_LABELS[finished.kind] ?? "Operação";
      if (finished.status === "done")
        showNotification("success", `${label} concluída`);
      else showNotification("error", `${label} falhou: ${finished.error}`);
    },
    [showNotification],
  );

  // a job started before (e.g. the page was reloaded while it ran)
  useEffect(() => {
    let active = true;
    adminGet("/admin/jobs/current", { skipLoading: true })
      .then((data) => {
        if (active) setJob(data?.job ?? null);
      })
      .catch(() => {
        // nothing to resume
      });
    return () => {
      active = false;
    };
  }, [adminGet]);

  // polling while the job is running
  useEffect(() => {
    if (job?.status !== "running") return;

    let active = true;
    const timer = setTimeout(async () => {
      try {
        const data = await adminGet(`/admin/jobs/${job.id}`, {
          skipLoading: true,
        });
        if (!active) return;
        setJob(data.job);
        if (data.job.status !== "running") notifyEnd(data.job);
      } catch (err) {
        if (!active || isAuthError(err)) return;
        if (err.status === 404) {
          const lost = {
            ...job,
            status: "failed",
            error:
              "a tarefa foi interrompida porque o servidor reiniciou. O que já foi salvo continua salvo; rode de novo.",
          };
          setJob(lost);
          notifyEnd(lost);
        } else {
          setRetry((count) => count + 1); // network error: try again
        }
      }
    }, POLL_MS);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [job, retry, adminGet, notifyEnd]);

  const startJob = useCallback(
    async (path, body) => {
      try {
        const data = await adminPost(path, body);
        setJob(data.job);
        return data.job;
      } catch (err) {
        if (err.status === 409 && err.data?.job) {
          setJob(err.data.job);
          showNotification(
            "warning",
            "Já existe uma operação em andamento. Aguarde ela terminar.",
          );
        } else if (!isAuthError(err)) {
          showNotification("error", err.message);
        }
        return null;
      }
    },
    [adminPost, showNotification],
  );

  return { job, startJob, busy: job?.status === "running" };
}
