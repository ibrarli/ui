import type * as React from "react"

import AccordionDemo from "./accordion-demo"
import AlertDemo from "./alert-demo"
import AlertDialogDemo from "./alert-dialog-demo"
import AvatarDemo from "./avatar-demo"
import BadgeDemo from "./badge-demo"
import BannerDemo from "./banner-demo"
import BreadcrumbDemo from "./breadcrumb-demo"
import ButtonDemo from "./button-demo"
import ButtonGroupDemo from "./button-group-demo"
import CalendarDemo from "./calendar-demo"
import CardDemo from "./card-demo"
import CarouselDemo from "./carousel-demo"
import ChartDemo from "./chart-demo"
import CheckboxDemo from "./checkbox-demo"
import CollapsibleDemo from "./collapsible-demo"
import ComboboxDemo from "./combobox-demo"
import CommandDemo from "./command-demo"
import ContextMenuDemo from "./context-menu-demo"
import CopyButtonDemo from "./copy-button-demo"
import DataTableDemo from "./data-table-demo"
import DatePickerDemo from "./date-picker-demo"
import DialogDemo from "./dialog-demo"
import DropdownMenuDemo from "./dropdown-menu-demo"
import EmptyStateDemo from "./empty-state-demo"
import FieldDemo from "./field-demo"
import FileUploadDemo from "./file-upload-demo"
import HoverCardDemo from "./hover-card-demo"
import InputDemo from "./input-demo"
import InputGroupDemo from "./input-group-demo"
import InputOTPDemo from "./input-otp-demo"
import KbdDemo from "./kbd-demo"
import LabelDemo from "./label-demo"
import MenubarDemo from "./menubar-demo"
import NavbarDemo from "./navbar-demo"
import NavigationMenuDemo from "./navigation-menu-demo"
import NumberInputDemo from "./number-input-demo"
import PaginationDemo from "./pagination-demo"
import PasswordInputDemo from "./password-input-demo"
import PopoverDemo from "./popover-demo"
import ProgressDemo from "./progress-demo"
import ProgressRingDemo from "./progress-ring-demo"
import RadioGroupDemo from "./radio-group-demo"
import RatingDemo from "./rating-demo"
import ScrollAreaDemo from "./scroll-area-demo"
import SelectDemo from "./select-demo"
import SeparatorDemo from "./separator-demo"
import SheetDemo from "./sheet-demo"
import SidebarDemo from "./sidebar-demo"
import SkeletonDemo from "./skeleton-demo"
import SliderDemo from "./slider-demo"
import SpinnerDemo from "./spinner-demo"
import StatCardDemo from "./stat-card-demo"
import StepperDemo from "./stepper-demo"
import SwitchDemo from "./switch-demo"
import TableDemo from "./table-demo"
import TabsDemo from "./tabs-demo"
import TagInputDemo from "./tag-input-demo"
import TextareaDemo from "./textarea-demo"
import TimelineDemo from "./timeline-demo"
import ToastDemo from "./toast-demo"
import ToggleDemo from "./toggle-demo"
import ToggleGroupDemo from "./toggle-group-demo"
import TooltipDemo from "./tooltip-demo"

export const examples: Record<string, React.ComponentType> = {
  accordion: AccordionDemo,
  alert: AlertDemo,
  "alert-dialog": AlertDialogDemo,
  avatar: AvatarDemo,
  badge: BadgeDemo,
  banner: BannerDemo,
  breadcrumb: BreadcrumbDemo,
  button: ButtonDemo,
  "button-group": ButtonGroupDemo,
  calendar: CalendarDemo,
  card: CardDemo,
  carousel: CarouselDemo,
  chart: ChartDemo,
  checkbox: CheckboxDemo,
  collapsible: CollapsibleDemo,
  combobox: ComboboxDemo,
  command: CommandDemo,
  "context-menu": ContextMenuDemo,
  "copy-button": CopyButtonDemo,
  "data-table": DataTableDemo,
  "date-picker": DatePickerDemo,
  dialog: DialogDemo,
  "dropdown-menu": DropdownMenuDemo,
  "empty-state": EmptyStateDemo,
  field: FieldDemo,
  "file-upload": FileUploadDemo,
  "hover-card": HoverCardDemo,
  input: InputDemo,
  "input-group": InputGroupDemo,
  "input-otp": InputOTPDemo,
  kbd: KbdDemo,
  label: LabelDemo,
  menubar: MenubarDemo,
  navbar: NavbarDemo,
  "navigation-menu": NavigationMenuDemo,
  "number-input": NumberInputDemo,
  pagination: PaginationDemo,
  "password-input": PasswordInputDemo,
  popover: PopoverDemo,
  progress: ProgressDemo,
  "progress-ring": ProgressRingDemo,
  "radio-group": RadioGroupDemo,
  rating: RatingDemo,
  "scroll-area": ScrollAreaDemo,
  select: SelectDemo,
  separator: SeparatorDemo,
  sheet: SheetDemo,
  sidebar: SidebarDemo,
  skeleton: SkeletonDemo,
  slider: SliderDemo,
  spinner: SpinnerDemo,
  "stat-card": StatCardDemo,
  stepper: StepperDemo,
  switch: SwitchDemo,
  table: TableDemo,
  tabs: TabsDemo,
  "tag-input": TagInputDemo,
  textarea: TextareaDemo,
  timeline: TimelineDemo,
  toast: ToastDemo,
  toggle: ToggleDemo,
  "toggle-group": ToggleGroupDemo,
  tooltip: TooltipDemo,
}

/** Examples that need the full preview width. */
export const wideExamples = new Set(["sidebar", "navbar"])
