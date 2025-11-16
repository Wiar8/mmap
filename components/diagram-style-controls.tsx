"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { DiagramStyle } from "@/types";
import { Palette, RotateCcw } from "lucide-react";

interface DiagramStyleControlsProps {
  style: DiagramStyle;
  onStyleChange: (style: DiagramStyle) => void;
}

export function DiagramStyleControls({
  style,
  onStyleChange,
}: DiagramStyleControlsProps) {
  const resetToDefaults = () => {
    onStyleChange({
      theme: "sky",
      fontSize: 14,
      fontFamily: "inherit",
    });
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5" />
              Text Settings
            </CardTitle>
            <CardDescription>
              Adjust font size and family
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={resetToDefaults}
            className="text-xs"
          >
            <RotateCcw className="h-3 w-3 mr-1" />
            Reset
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Font Size */}
        <div className="space-y-2">
          <Label>Font Size: {style.fontSize || 14}px</Label>
          <Input
            type="range"
            min="10"
            max="24"
            value={style.fontSize || 14}
            onChange={(e) =>
              onStyleChange({ ...style, fontSize: parseInt(e.target.value) })
            }
            className="w-full"
          />
        </div>

        {/* Font Family */}
        <div className="space-y-2">
          <Label>Font Family</Label>
          <Select
            value={style.fontFamily || "inherit"}
            onValueChange={(value) =>
              onStyleChange({ ...style, fontFamily: value })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="inherit">Default</SelectItem>
              <SelectItem value="Arial, sans-serif">Arial</SelectItem>
              <SelectItem value="'Courier New', monospace">
                Courier New
              </SelectItem>
              <SelectItem value="Georgia, serif">Georgia</SelectItem>
              <SelectItem value="'Trebuchet MS', sans-serif">
                Trebuchet MS
              </SelectItem>
              <SelectItem value="Verdana, sans-serif">Verdana</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
}
