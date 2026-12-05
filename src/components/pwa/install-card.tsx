"use client";

import { Smartphone } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { InstallInstructions } from "./install-instructions";
import { useInstallMode } from "./install-state";

export function InstallCard() {
  const mode = useInstallMode();
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Smartphone className="size-4" aria-hidden /> Install on your phone
        </CardTitle>
        <CardDescription>
          Adds MathMentor to the home screen. It opens full-screen and lessons work offline. Installing also keeps your
          on-device progress from being cleared by the browser.
        </CardDescription>
      </CardHeader>
      <CardContent>{mode && <InstallInstructions mode={mode} />}</CardContent>
    </Card>
  );
}
