"use client";

import { useState, useCallback } from "react";
import { Input } from "@/components/ui/input";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CompanyLogo } from "./company-logo";
import { Check, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMemo } from "react";

const POPULAR_COMPANIES = [
  "Google",
  "Microsoft",
  "Apple",
  "Amazon",
  "Meta",
  "Tesla",
  "Netflix",
  "IBM",
  "Intel",
  "Nvidia",
  "Adobe",
  "Salesforce",
];

interface CompanySearchProps {
  value?: string;
  onSelect: (company: string) => void;
  placeholder?: string;
}

export function CompanySearch({
  value = "",
  onSelect,
  placeholder = "Search companies...",
}: CompanySearchProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(value);

  // Filter popular companies based on search
  const filteredCompanies = useMemo(() => {
    if (!search) return POPULAR_COMPANIES;
    return POPULAR_COMPANIES.filter((company) =>
      company.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  const handleSelect = useCallback(
    (company: string) => {
      onSelect(company);
      setSearch(company);
      setOpen(false);
    },
    [onSelect]
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={placeholder}
            className="pl-10"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
          />
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-[200px] p-0" align="start">
        <Command>
          <CommandList>
            {search && !filteredCompanies.includes(search) && (
              <CommandGroup>
                <CommandItem
                  value={search}
                  onSelect={() => handleSelect(search)}
                >
                  <div className="flex items-center gap-2 flex-1">
                    <CompanyLogo companyName={search} size="sm" />
                    <span>{search}</span>
                  </div>
                </CommandItem>
              </CommandGroup>
            )}

            {filteredCompanies.length > 0 && (
              <CommandGroup heading="Popular Companies">
                {filteredCompanies.map((company) => (
                  <CommandItem
                    key={company}
                    value={company}
                    onSelect={() => handleSelect(company)}
                  >
                    <div className="flex items-center gap-2 flex-1">
                      <CompanyLogo companyName={company} size="sm" />
                      <span>{company}</span>
                    </div>
                    {search.toLowerCase() === company.toLowerCase() && (
                      <Check className="h-4 w-4 ml-auto" />
                    )}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {filteredCompanies.length === 0 && (
              <CommandEmpty>No companies found.</CommandEmpty>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
