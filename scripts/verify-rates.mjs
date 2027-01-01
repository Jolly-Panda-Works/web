import fs from "node:fs";
const expected = JSON.parse(fs.readFileSync("data/rate.json"));
const today = date => new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Tehran"}).format(date);
if (today(new Date(expected.fetchedAt)) !== today(new Date())) throw Error("Provider did not refresh the rate today");
for (const url of ["https://web.jollypanda.ir/api/v1/rates/usd-irr.json","https://booking.jollypanda.ir/api/rate"]) {
  let ok = false;
  for(let n=0;n<28;n++) {
    try {
      const rate = await (await fetch(url,{signal:AbortSignal.timeout(10000)})).json();
      if(rate.fetchedAt === expected.fetchedAt && rate.rateRial === expected.rateRial) {ok=true;break;}
    } catch {}
    await new Promise(resolve=>setTimeout(resolve,30000));
  }
  if(!ok) throw Error("Snapshot not visible on "+url);
}
