import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Page() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {["Palliative", "Inpatient", "CDU", "Screening", "Treatment"].map((x) => (
        <Card key={x}>
          <CardHeader>
            <CardTitle>{x}</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Module shell ready. Add routes & data when you’re ready.</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
