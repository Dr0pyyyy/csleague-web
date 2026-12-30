'use client';

import { useState } from 'react';

/** Stav souhlasu se zveřejněním a jeho změna. V náhledu se mění jen na obrazovce, nic se neukládá. */
export function ConsentSwitch({
  names,
  labels,
}: {
  /** Jak je hráč vidět se souhlasem a bez něj. */
  names: { given: string; notGiven: string };
  labels: Record<'state' | 'given' | 'notGiven' | 'shownAs' | 'withdraw' | 'give' | 'previewChange', string>;
}) {
  const [given, setGiven] = useState(true);
  const [changed, setChanged] = useState(false);
  return (
    <div className="border border-line2 bg-bk2 p-5 md:p-8">
      <div role="status">
        <dl className="grid gap-x-10 gap-y-5 md:grid-cols-2">
          <div>
            <dt className="text-[14px] leading-6 text-dm">{labels.state}</dt>
            <dd data-consent={given} className={`text-[18px] leading-7 font-semibold ${given ? 'text-ok' : 'text-iv'}`}>
              {given ? labels.given : labels.notGiven}
            </dd>
          </div>
          <div>
            <dt className="text-[14px] leading-6 text-dm">{labels.shownAs}</dt>
            <dd className="font-display text-[24px] leading-7 font-black text-iv uppercase">{given ? names.given : names.notGiven}</dd>
          </div>
        </dl>
        {changed && <p className="mt-5 text-[15px] leading-6 text-mu">{labels.previewChange}</p>}
      </div>
      <button
        type="button"
        onClick={() => {
          setGiven(!given);
          setChanged(true);
        }}
        className={`btn mt-6 cursor-pointer ${given ? 'btn-danger' : 'btn-primary'}`}
      >
        {given ? labels.withdraw : labels.give}
      </button>
    </div>
  );
}
