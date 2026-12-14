import type * as React from "react"

import AccordionDemo from "./accordion-demo"
import AlertDemo from "./alert-demo"
import AlertDialogDemo from "./alert-dialog-demo"
import AvatarDemo from "./avatar-demo"
import BadgeDemo from "./badge-demo"
import BreadcrumbDemo from "./breadcrumb-demo"
import ButtonDemo from "./button-demo"
import CalendarDemo from "./calendar-demo"
import CardDemo from "./card-demo"
import ChartDemo from "./chart-demo"
import CheckboxDemo from "./checkbox-demo"
import CollapsibleDemo from "./collapsible-demo"
import ComboboxDemo from "./combobox-demo"
import CommandDemo from "./command-demo"
import ContextMenuDemo from "./context-menu-demo"
import DataTableDemo from "./data-table-demo"
import DatePickerDemo from "./date-picker-demo"
import DialogDemo from "./dialog-demo"
import DropdownMenuDemo from "./dropdown-menu-demo"
import FileUploadDemo from "./file-upload-demo"
import InputDemo from "./input-demo"
import LabelDemo from "./label-demo"
import NavbarDemo from "./navbar-demo"
import PaginationDemo from "./pagination-demo"
import PopoverDemo from "./popover-demo"
import ProgressDemo from "./progress-demo"
import RadioGroupDemo from "./radio-group-demo"
import SelectDemo from "./select-demo"
import SeparatorDemo from "./separator-demo"
import SheetDemo from "./sheet-demo"
import SidebarDemo from "./sidebar-demo"
import SkeletonDemo from "./skeleton-demo"
import SliderDemo from "./slider-demo"
import StatCardDemo from "./stat-card-demo"
import StepperDemo from "./stepper-demo"
import SwitchDemo from "./switch-demo"
import TableDemo from "./table-demo"
import TabsDemo from "./tabs-demo"
import TextareaDemo from "./textarea-demo"
import ToastDemo from "./toast-demo"
import ToggleDemo from "./toggle-demo"
import ToggleGroupDemo from "./toggle-group-demo"
import TooltipDemo from "./tooltip-demo"

export const examples: Record<string, React.ComponentType> = {
  accordion: AccordionDemo,
  "alert-dialog": AlertDialogDemo,
  alert: AlertDemo,
  avatar: AvatarDemo,
  badge: BadgeDemo,
  breadcrumb: BreadcrumbDemo,
  button: ButtonDemo,
  calendar: CalendarDemo,
  card: CardDemo,
  chart: ChartDemo,
  checkbox: CheckboxDemo,
  collapsible: CollapsibleDemo,
  combobox: ComboboxDemo,
  command: CommandDemo,
  "context-menu": ContextMenuDemo,
  "data-table": DataTableDemo,
  "date-picker": DatePickerDemo,
  dialog: DialogDemo,
  "dropdown-menu": DropdownMenuDemo,
  "file-upload": FileUploadDemo,
  input: InputDemo,
  label: LabelDemo,
  navbar: NavbarDemo,
  pagination: PaginationDemo,
  popover: PopoverDemo,
  progress: ProgressDemo,
  "radio-group": RadioGroupDemo,
  select: SelectDemo,
  separator: SeparatorDemo,
  sheet: SheetDemo,
  sidebar: SidebarDemo,
  skeleton: SkeletonDemo,
  slider: SliderDemo,
  "stat-card": StatCardDemo,
  stepper: StepperDemo,
  switch: SwitchDemo,
  table: TableDemo,
  tabs: TabsDemo,
  textarea: TextareaDemo,
  toast: ToastDemo,
  "toggle-group": ToggleGroupDemo,
  toggle: ToggleDemo,
  tooltip: TooltipDemo,
}

/** Examples that need the full preview width. */
export const wideExamples = new Set(["sidebar", "navbar"])
