import { Badge } from "@/components/ui/badge"
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "@/components/ui/description-list"

export default function DescriptionListDemo() {
  return (
    <div className="grid w-full max-w-md gap-4">
      <div className="rounded-3xl bg-card p-6 shadow-soft">
        <DescriptionList>
          <DescriptionItem>
            <DescriptionTerm>Invoice</DescriptionTerm>
            <DescriptionDetails>INV-1042</DescriptionDetails>
          </DescriptionItem>
          <DescriptionItem>
            <DescriptionTerm>Status</DescriptionTerm>
            <DescriptionDetails>
              <Badge variant="success">Paid</Badge>
            </DescriptionDetails>
          </DescriptionItem>
          <DescriptionItem>
            <DescriptionTerm>Amount</DescriptionTerm>
            <DescriptionDetails className="tabular-nums">$2,400.00</DescriptionDetails>
          </DescriptionItem>
        </DescriptionList>
      </div>
      <div className="rounded-3xl bg-card p-6 shadow-soft">
        <DescriptionList layout="stacked" className="grid-cols-2">
          <DescriptionItem>
            <DescriptionTerm>Customer</DescriptionTerm>
            <DescriptionDetails>Northwind</DescriptionDetails>
          </DescriptionItem>
          <DescriptionItem>
            <DescriptionTerm>Plan</DescriptionTerm>
            <DescriptionDetails>Enterprise</DescriptionDetails>
          </DescriptionItem>
          <DescriptionItem className="col-span-2">
            <DescriptionTerm>Billing email</DescriptionTerm>
            <DescriptionDetails>billing@northwind.example</DescriptionDetails>
          </DescriptionItem>
        </DescriptionList>
      </div>
    </div>
  )
}
