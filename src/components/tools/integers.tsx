"use client";

import { useState } from "react";
import { classroomNumber, commonNumbers, divisors } from "@/calculators/mathematics/classroom";
import { ToolColumns, Field, Workspace } from "./controls";

function Chips({ values }: { values: readonly (number | bigint)[] }) {
  return (
    <div className="chips">
      {values.map((n) => (
        <span key={String(n)}>{String(n)}</span>
      ))}
    </div>
  );
}
export function SingleInteger({ check = false }: { check?: boolean }) {
  const [text, set] = useState(check ? "97" : "36");
  const n = classroomNumber(text, check);
  const data = typeof n === "number" ? divisors(n) : null;
  return (
    <Workspace>
      <ToolColumns>
        <div className="stack">
          <Field
            label="Whole number"
            id="integer"
            value={text}
            set={set}
            error={typeof n === "string" ? n : undefined}
          />
          <div className="actions">
            {(check ? [2, 17, 25, 97] : [12, 24, 36, 100]).map((v) => (
              <button key={v} onClick={() => set(String(v))}>
                {v}
              </button>
            ))}
            <button onClick={() => set(check ? "97" : "36")}>Reset</button>
          </div>
          <p>Classroom range up to 1,000,000</p>
          {check ? (
            <details>
              <summary>Primes below 100</summary>
              <Chips
                values={Array.from({ length: 98 }, (_, i) => i + 2).filter(
                  (x) => divisors(x).primes.length === 1
                )}
              />
            </details>
          ) : (
            data && (
              <details>
                <summary>Factor pairs and steps</summary>
                <p>Try each divisor up to √{n}. Each exact division gives one pair.</p>
                <table>
                  <thead>
                    <tr>
                      <th>Factor</th>
                      <th>Partner</th>
                      <th>Product</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.pairs.map(([a, b]) => (
                      <tr key={a}>
                        <td>{a}</td>
                        <td>{b}</td>
                        <td>{n}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
            )
          )}
        </div>
        {data && typeof n === "number" && (
          <div className="stack">
            <div className="readout" role="status">
              <strong className="calc-primary-result">
                {check
                  ? data.kind
                  : data.factors.length + " positive factor" + (n === 1 ? "" : "s")}
              </strong>
              {check
                ? n < 2
                  ? "A prime must be greater than one."
                  : data.primes.length === 1
                    ? "Only 1 and " + n + " divide " + n + " exactly."
                    : n + " = " + data.primes[0] + " × " + n / data.primes[0]
                : data.kind + " · Sum " + data.sum}
            </div>
            {n > 0 && (
              <>
                <h2 className="calc-section-heading">Positive factors of {n}</h2>
                <Chips values={data.factors} />
              </>
            )}
            {n > 1 ? (
              <>
                <p>
                  Prime factorization <b>{data.primes.join(" × ")}</b>
                </p>
                {data.primes.length > 1 ? (
                  <details>
                    <summary>Factor tree</summary>
                    {data.primes.slice(0, -1).map((v, i) => {
                      const value = data.primes.slice(i).reduce((a, b) => a * b, 1);
                      return (
                        <div key={i} style={{ marginLeft: Math.min(i, 8) * 10 }}>
                          {value}
                          <div className="branch">
                            ├ {v}　└ {value / v}
                          </div>
                        </div>
                      );
                    })}
                  </details>
                ) : (
                  <p>
                    No whole number from 2 through √{n} divides {n} exactly.
                  </p>
                )}
              </>
            ) : (
              <p>{n === 1 ? "One has no prime factors." : "Every nonzero integer divides zero."}</p>
            )}
          </div>
        )}
      </ToolColumns>
    </Workspace>
  );
}

export function CommonInteger({ multiple = false }: { multiple?: boolean }) {
  const start = multiple ? "4, 6, 8" : "24, 36, 60";
  const [text, set] = useState(start);
  const result = commonNumbers(text);
  const data = typeof result === "string" ? null : result;
  return (
    <Workspace>
      <ToolColumns>
        <div className="stack">
          <Field
            signed
            id="values"
            label="Integers separated by commas or spaces"
            value={text}
            set={set}
            error={typeof result === "string" ? result : undefined}
          />
          <div className="actions">
            {["12, 18", "7, 11", "48, 0"].map((v) => (
              <button key={v} onClick={() => set(v)}>
                {v}
              </button>
            ))}
            <button onClick={() => set(start)}>Reset</button>
          </div>
          {data && (
            <>
              <details open>
                <summary>{multiple ? "LCM using the GCF" : "Euclidean algorithm"}</summary>
                {(multiple ? data.products : data.euclid).map((s, i) => (
                  <p key={i}>{s}</p>
                ))}
                <p>
                  {multiple
                    ? "Divide by the pair’s GCF before multiplying."
                    : "Use absolute values. Each nonzero last divisor becomes the next pair’s first number. A zero leaves the other number unchanged."}
                </p>
              </details>
              {data.gcf > 0 && data.absolute.every((n) => n <= 1000000) && (
                <details>
                  <summary>Prime factorization method</summary>
                  {data.absolute.map((n, i) => (
                    <p key={i}>
                      {String(n)} ={" "}
                      {n > 1
                        ? divisors(Number(n)).primes.join(" × ")
                        : String(n) + " (no prime factors)"}
                    </p>
                  ))}
                  <p>
                    {multiple
                      ? "For nonzero inputs use each prime’s highest power. A zero makes the LCM zero."
                      : "Ignore zeros and take the lowest power shared by all remaining numbers. An empty product is 1."}
                  </p>
                </details>
              )}
            </>
          )}
        </div>
        {data && (
          <div className="stack">
            <div className="readout" role="status">
              {multiple ? "Least common multiple" : "Greatest common factor"}
              <strong className="calc-primary-result">
                {String(multiple ? data.lcm : data.gcf)}
              </strong>
              {data.gcf === BigInt(0)
                ? "GCF(0, …, 0) is 0 by convention. There is no greatest positive divisor."
                : multiple
                  ? "GCF = " + data.gcf
                  : "Reduced ratio " + data.inputs.map((n) => n / data.gcf).join(" : ")}
            </div>
            {multiple ? (
              data.lcm > 0 ? (
                <>
                  <h2 className="calc-section-heading">First common multiples</h2>
                  <Chips values={[1, 2, 3, 4, 5].map((i) => data.lcm * BigInt(i))} />
                </>
              ) : (
                <p>Zero has no positive multiples.</p>
              )
            ) : data.gcf > 0 && data.gcf <= 1000000 ? (
              <>
                <h2 className="calc-section-heading">Common positive factors</h2>
                <Chips values={divisors(Number(data.gcf)).factors} />
              </>
            ) : (
              <p>
                {data.gcf === BigInt(0)
                  ? "Every positive integer divides zero."
                  : "Factor lists cover GCFs from 1 to 1,000,000."}
              </p>
            )}
          </div>
        )}
      </ToolColumns>
    </Workspace>
  );
}
