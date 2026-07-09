/** Manually process queued notifications (normally run by cron). */
import { drainOutbox } from "../src/lib/outbox";

drainOutbox()
  .then((r) => console.log(`Processed ${r.processed} job(s).`))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
