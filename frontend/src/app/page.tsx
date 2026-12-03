
"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  Users,
  Globe,
  BriefcaseBusiness,
  LayoutDashboard,
  UserRound,
  ChartColumn,
  Plus,
  Search,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  X,
  RefreshCw,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { apiFetch } from "@/lib/api";

type Tab = "overview" | "employees" | "analytics";

type Country = {
  id: number;
  name: string;
  iso_code: string;
  currency_code: string;
};

type Department = {
  id: number;
  name: string;
};

type Employee = {
  id: number;
  employee_code: string;
  full_name: string;
  email: string;
  job_title: string;
  salary: string;
  joining_date: string;
  employment_status: string;
  country: Country;
  department: Department;
};

type Overview = {
  total_employees: number;
  total_countries: number;
  total_departments: number;
  countries: {
    country_id: number;
    country: string;
    currency_code: string;
    employee_count: number;
    average_salary: string;
  }[];
};

type CountryStats = {
  country: {
    id: number;
    name: string;
    currency_code: string;
  };
  employee_count: number;
  salary: {
    minimum: string | null;
    maximum: string | null;
    average: number | null;
  };
};

type JobTitleStat = {
  job_title: string;
  employee_count: number;
  average_salary: string;
  minimum_salary: string;
  maximum_salary: string;
};

type EmployeeForm = {
  employee_code: string;
  full_name: string;
  email: string;
  job_title: string;
  country_id: string;
  department_id: string;
  salary: string;
  joining_date: string;
  employment_status: string;
};

const emptyForm: EmployeeForm = {
  employee_code: "",
  full_name: "",
  email: "",
  job_title: "",
  country_id: "",
  department_id: "",
  salary: "",
  joining_date: "",
  employment_status: "active",
};

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

function money(value: string | number | null, currency: string) {
  if (value === null || value === undefined) return "—";

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(Number(value));
  } catch {
    return `${value} ${currency}`;
  }
}

export default function Home() {
  const [tab, setTab] = useState<Tab>("overview");

  const [overview, setOverview] = useState<Overview | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);

  const [countryStats, setCountryStats] = useState<CountryStats | null>(null);
  const [jobStats, setJobStats] = useState<JobTitleStat[]>([]);
  const [selectedCountry, setSelectedCountry] = useState("");

  const [search, setSearch] = useState("");
  const [countryFilter, setCountryFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] =
    useState<Employee | null>(null);
  const [form, setForm] = useState<EmployeeForm>(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // Load initial dashboard and master data
  useEffect(() => {
    async function loadInitialData() {
      try {
        setLoading(true);

        const [dashboard, countryList, departmentList] =
          await Promise.all([
            apiFetch<Overview>("/analytics/overview"),
            apiFetch<Country[]>("/countries"),
            apiFetch<Department[]>("/departments"),
          ]);

        setOverview(dashboard);
        setCountries(countryList);
        setDepartments(departmentList);

        if (countryList.length > 0) {
          setSelectedCountry(String(countryList[0].id));
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load application"
        );
      } finally {
        setLoading(false);
      }
    }

    loadInitialData();
  }, []);

  // Load employees with server-side search and pagination
  useEffect(() => {
    async function loadEmployees() {
      try {
        const params = new URLSearchParams({
          page: String(page),
          per_page: "10",
        });

        if (search.trim()) params.set("search", search.trim());
        if (countryFilter) params.set("country_id", countryFilter);

        const result = await apiFetch<{
          data: Employee[];
          meta: {
            total_count: number;
            total_pages: number;
          };
        }>(`/employees?${params.toString()}`);

        setEmployees(result.data);
        setTotalCount(result.meta.total_count);
        setTotalPages(Math.max(result.meta.total_pages, 1));
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load employees"
        );
      }
    }

    loadEmployees();
  }, [page, search, countryFilter, refreshKey]);

  // Load analytics for the selected country
  useEffect(() => {
    if (!selectedCountry) return;

    async function loadAnalytics() {
      try {
        const [stats, titles] = await Promise.all([
          apiFetch<CountryStats>(
            `/analytics/countries/${selectedCountry}`
          ),
          apiFetch<{ data: JobTitleStat[] }>(
            `/analytics/job_titles?country_id=${selectedCountry}`
          ),
        ]);

        setCountryStats(stats);
        setJobStats(titles.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load analytics"
        );
      }
    }

    loadAnalytics();
  }, [selectedCountry, refreshKey]);

  // Refresh organization overview
  async function refreshOverview() {
    const result = await apiFetch<Overview>("/analytics/overview");
    setOverview(result);
  }

  function openAddModal() {
    setEditingEmployee(null);
    setForm({
      ...emptyForm,
      country_id: countries[0] ? String(countries[0].id) : "",
      department_id: departments[0] ? String(departments[0].id) : "",
    });
    setModalOpen(true);
    setError("");
  }

  function openEditModal(employee: Employee) {
    setEditingEmployee(employee);

    setForm({
      employee_code: employee.employee_code,
      full_name: employee.full_name,
      email: employee.email,
      job_title: employee.job_title,
      country_id: String(employee.country.id),
      department_id: String(employee.department.id),
      salary: String(employee.salary),
      joining_date: employee.joining_date,
      employment_status: employee.employment_status,
    });

    setModalOpen(true);
    setError("");
  }

  async function saveEmployee(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    try {
      const payload = {
        employee: {
          ...form,
          salary: Number(form.salary),
          country_id: Number(form.country_id),
          department_id: Number(form.department_id),
        },
      };

      if (editingEmployee) {
        await apiFetch(`/employees/${editingEmployee.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch("/employees", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      setModalOpen(false);
      setNotice(
        editingEmployee
          ? "Employee updated successfully."
          : "Employee added successfully."
      );
      setRefreshKey((value) => value + 1);
      await refreshOverview();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save employee"
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteEmployee(employee: Employee) {
    const confirmed = window.confirm(
      `Delete employee ${employee.full_name}?`
    );

    if (!confirmed) return;

    try {
      await apiFetch(`/employees/${employee.id}`, {
        method: "DELETE",
      });

      setNotice("Employee deleted successfully.");
      setRefreshKey((value) => value + 1);
      await refreshOverview();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete employee"
      );
    }
  }

  function updateForm(
    field: keyof EmployeeForm,
    value: string
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  const activeCountry = countries.find(
    (country) => String(country.id) === selectedCountry
  );

  const navigation = [
    { id: "overview" as Tab, label: "Dashboard", icon: LayoutDashboard },
    { id: "employees" as Tab, label: "Employees", icon: UserRound },
    { id: "analytics" as Tab, label: "Salary Insights", icon: ChartColumn },
  ];

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <RefreshCw className="mx-auto mb-3 animate-spin text-blue-600" />
          <p className="text-sm text-slate-500">Loading PeoplePulse...</p>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white p-5 md:block">
          <div className="mb-10 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <BriefcaseBusiness size={21} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">PeoplePulse</h1>
              <p className="text-xs text-slate-400">Salary Management</p>
            </div>
          </div>

          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const selected = tab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                    selected
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon size={19} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-12 rounded-xl bg-slate-50 p-4">
            <p className="text-sm font-semibold">HR Workspace</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Manage your organization's employees and salary insights.
            </p>
          </div>
        </aside>

        {/* Main content */}
        <main className="min-w-0 flex-1">
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 md:px-8">
            <div>
              <h2 className="text-lg font-bold">
                {navigation.find((item) => item.id === tab)?.label}
              </h2>
              <p className="text-xs text-slate-400">
                PeoplePulse / {navigation.find((item) => item.id === tab)?.label}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden text-sm text-slate-500 sm:inline">
                HR Manager
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                HR
              </div>
            </div>
          </header>

          {/* Mobile navigation */}
          <div className="flex gap-2 overflow-x-auto border-b border-slate-200 bg-white px-4 py-3 md:hidden">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                    tab === item.id
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-500"
                  }`}
                >
                  <Icon size={16} />
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="space-y-6 p-5 md:p-8">
            {error && (
              <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
                <button onClick={() => setError("")}>
                  <X size={17} />
                </button>
              </div>
            )}

            {notice && (
              <div className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                {notice}
                <button onClick={() => setNotice("")}>
                  <X size={17} />
                </button>
              </div>
            )}

            {/* Dashboard */}
            {tab === "overview" && (
              <>
                <div>
                  <h3 className="text-2xl font-bold">Organization Overview</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Monitor your workforce and organizational distribution.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  <StatCard
                    label="Total Employees"
                    value={(overview?.total_employees ?? 0).toLocaleString()}
                    description="Employees in the organization"
                    icon={<Users size={21} />}
                  />
                  <StatCard
                    label="Countries"
                    value={overview?.total_countries ?? 0}
                    description="Countries with employees"
                    icon={<Globe size={21} />}
                  />
                  <StatCard
                    label="Departments"
                    value={overview?.total_departments ?? 0}
                    description="Departments with employees"
                    icon={<BriefcaseBusiness size={21} />}
                  />
                </div>

                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-6">
                    <h4 className="font-semibold">Employees by Country</h4>
                    <p className="mt-1 text-sm text-slate-400">
                      Workforce distribution across countries
                    </p>
                  </div>

                  <div className="h-80">
                    {overview?.countries.length ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={overview.countries}
                          margin={{ top: 5, right: 15, left: 0, bottom: 5 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                          />
                          <XAxis
                            dataKey="country"
                            tick={{ fontSize: 12 }}
                            angle={-15}
                            textAnchor="end"
                            height={55}
                          />
                          <YAxis allowDecimals={false} />
                          <Tooltip />
                          <Bar
                            dataKey="employee_count"
                            name="Employees"
                            fill="#2563eb"
                            radius={[6, 6, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <EmptyState message="No employee data available yet." />
                    )}
                  </div>
                </section>

                <p className="text-xs text-slate-400">
                  Salary amounts are analyzed separately by country to avoid
                  comparing different currencies.
                </p>
              </>
            )}

            {/* Employees */}
            {tab === "employees" && (
              <>
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h3 className="text-2xl font-bold">Employees</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Manage employee records and compensation details.
                    </p>
                  </div>

                  <button
                    onClick={openAddModal}
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
                  >
                    <Plus size={18} />
                    Add Employee
                  </button>
                </div>

                <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="mb-4 flex flex-col gap-3 lg:flex-row">
                    <div className="relative flex-1">
                      <Search
                        className="absolute left-3 top-3 text-slate-400"
                        size={17}
                      />
                      <input
                        value={search}
                        onChange={(event) => {
                          setSearch(event.target.value);
                          setPage(1);
                        }}
                        placeholder="Search name, email, employee code or job title..."
                        className={`${inputClass} pl-10`}
                      />
                    </div>

                    <select
                      value={countryFilter}
                      onChange={(event) => {
                        setCountryFilter(event.target.value);
                        setPage(1);
                      }}
                      className={`${inputClass} lg:w-52`}
                    >
                      <option value="">All countries</option>
                      {countries.map((country) => (
                        <option key={country.id} value={country.id}>
                          {country.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[850px] text-left text-sm">
                      <thead className="border-y border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                        <tr>
                          <th className="px-4 py-3">Employee</th>
                          <th className="px-4 py-3">Job Title</th>
                          <th className="px-4 py-3">Department</th>
                          <th className="px-4 py-3">Country</th>
                          <th className="px-4 py-3">Salary</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {employees.map((employee) => (
                          <tr key={employee.id} className="hover:bg-slate-50">
                            <td className="px-4 py-4">
                              <p className="font-semibold">{employee.full_name}</p>
                              <p className="mt-1 text-xs text-slate-400">
                                {employee.employee_code} · {employee.email}
                              </p>
                            </td>
                            <td className="px-4 py-4">{employee.job_title}</td>
                            <td className="px-4 py-4">
                              {employee.department?.name}
                            </td>
                            <td className="px-4 py-4">
                              {employee.country?.name}
                            </td>
                            <td className="whitespace-nowrap px-4 py-4 font-medium">
                              {money(
                                employee.salary,
                                employee.country?.currency_code || "INR"
                              )}
                            </td>
                            <td className="px-4 py-4">
                              <span
                                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                  employee.employment_status === "active"
                                    ? "bg-green-50 text-green-700"
                                    : employee.employment_status === "on_leave"
                                      ? "bg-amber-50 text-amber-700"
                                      : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                {employee.employment_status.replace("_", " ")}
                              </span>
                            </td>
                            <td className="px-4 py-4">
                              <div className="flex justify-end gap-2">
                                <button
                                  title="Edit employee"
                                  onClick={() => openEditModal(employee)}
                                  className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-700"
                                >
                                  <Pencil size={17} />
                                </button>
                                <button
                                  title="Delete employee"
                                  onClick={() => deleteEmployee(employee)}
                                  className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                                >
                                  <Trash2 size={17} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}

                        {employees.length === 0 && (
                          <tr>
                            <td colSpan={7} className="py-12">
                              <EmptyState message="No employees found." />
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <p className="text-sm text-slate-500">
                      {totalCount.toLocaleString()} employees · Page {page} of{" "}
                      {totalPages}
                    </p>
                    <div className="flex gap-2">
                      <button
                        disabled={page <= 1}
                        onClick={() => setPage((value) => value - 1)}
                        className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <button
                        disabled={page >= totalPages}
                        onClick={() => setPage((value) => value + 1)}
                        className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </div>
                  </div>
                </section>
              </>
            )}

            {/* Salary Analytics */}
            {tab === "analytics" && (
              <>
                <div>
                  <h3 className="text-2xl font-bold">Salary Insights</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Analyze compensation by country and job title.
                  </p>
                </div>

                <div className="max-w-sm">
                  <label className="mb-2 block text-sm font-medium">
                    Select country
                  </label>
                  <select
                    value={selectedCountry}
                    onChange={(event) => setSelectedCountry(event.target.value)}
                    className={inputClass}
                  >
                    {countries.map((country) => (
                      <option key={country.id} value={country.id}>
                        {country.name} ({country.currency_code})
                      </option>
                    ))}
                  </select>
                </div>

                {countryStats && (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                      <StatCard
                        label="Employees"
                        value={countryStats.employee_count.toLocaleString()}
                        description={countryStats.country.name}
                        icon={<Users size={21} />}
                      />
                      <StatCard
                        label="Minimum Salary"
                        value={money(
                          countryStats.salary.minimum,
                          countryStats.country.currency_code
                        )}
                        description="Lowest salary"
                        icon={<ChartColumn size={21} />}
                      />
                      <StatCard
                        label="Maximum Salary"
                        value={money(
                          countryStats.salary.maximum,
                          countryStats.country.currency_code
                        )}
                        description="Highest salary"
                        icon={<ChartColumn size={21} />}
                      />
                      <StatCard
                        label="Average Salary"
                        value={money(
                          countryStats.salary.average,
                          countryStats.country.currency_code
                        )}
                        description="Country average"
                        icon={<ChartColumn size={21} />}
                      />
                    </div>

                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                      <h4 className="font-semibold">Average Salary by Job Title</h4>
                      <p className="mt-1 text-sm text-slate-400">
                        {countryStats.country.name} ·{" "}
                        {countryStats.country.currency_code}
                      </p>

                      <div className="mt-5 h-80">
                        {jobStats.length > 0 ? (
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={jobStats.map((item) => ({
                                ...item,
                                average_salary: Number(item.average_salary),
                              }))}
                              margin={{ top: 5, right: 15, left: 0, bottom: 35 }}
                            >
                              <CartesianGrid
                                strokeDasharray="3 3"
                                vertical={false}
                              />
                              <XAxis
                                dataKey="job_title"
                                interval={0}
                                angle={-20}
                                textAnchor="end"
                                height={75}
                                tick={{ fontSize: 11 }}
                              />
                              <YAxis />
                              <Tooltip
                                formatter={(value) =>
                                  money(
                                    Number(value),
                                    countryStats.country.currency_code
                                  )
                                }
                              />
                              <Bar
                                dataKey="average_salary"
                                name="Average salary"
                                fill="#2563eb"
                                radius={[5, 5, 0, 0]}
                              />
                            </BarChart>
                          </ResponsiveContainer>
                        ) : (
                          <EmptyState message="No salary records available for this country." />
                        )}
                      </div>
                    </section>

                    <section className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                      <h4 className="mb-4 font-semibold">
                        Job Title Salary Breakdown
                      </h4>
                      <table className="w-full min-w-[600px] text-left text-sm">
                        <thead className="border-y border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                          <tr>
                            <th className="px-3 py-3">Job Title</th>
                            <th className="px-3 py-3">Employees</th>
                            <th className="px-3 py-3">Average</th>
                            <th className="px-3 py-3">Minimum</th>
                            <th className="px-3 py-3">Maximum</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {jobStats.map((item) => (
                            <tr key={item.job_title}>
                              <td className="px-3 py-3 font-medium">
                                {item.job_title}
                              </td>
                              <td className="px-3 py-3">
                                {item.employee_count}
                              </td>
                              <td className="px-3 py-3">
                                {money(item.average_salary, countryStats.country.currency_code)}
                              </td>
                              <td className="px-3 py-3">
                                {money(item.minimum_salary, countryStats.country.currency_code)}
                              </td>
                              <td className="px-3 py-3">
                                {money(item.maximum_salary, countryStats.country.currency_code)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </section>
                  </>
                )}
              </>
            )}
          </div>
        </main>
      </div>

      {/* Add / Edit Employee Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4">
          <div className="my-6 w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h3 className="text-lg font-bold">
                  {editingEmployee ? "Edit Employee" : "Add Employee"}
                </h3>
                <p className="text-xs text-slate-400">
                  Enter employee and compensation details.
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveEmployee} className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Employee Code">
                  <input
                    required
                    value={form.employee_code}
                    onChange={(e) => updateForm("employee_code", e.target.value)}
                    className={inputClass}
                    placeholder="EMP0001"
                  />
                </FormField>

                <FormField label="Full Name">
                  <input
                    required
                    value={form.full_name}
                    onChange={(e) => updateForm("full_name", e.target.value)}
                    className={inputClass}
                    placeholder="Employee full name"
                  />
                </FormField>

                <FormField label="Email Address">
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => updateForm("email", e.target.value)}
                    className={inputClass}
                    placeholder="employee@example.com"
                  />
                </FormField>

                <FormField label="Job Title">
                  <input
                    required
                    value={form.job_title}
                    onChange={(e) => updateForm("job_title", e.target.value)}
                    className={inputClass}
                    placeholder="Software Engineer"
                  />
                </FormField>

                <FormField label="Country">
                  <select
                    required
                    value={form.country_id}
                    onChange={(e) => updateForm("country_id", e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Select country</option>
                    {countries.map((country) => (
                      <option key={country.id} value={country.id}>
                        {country.name} ({country.currency_code})
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField label="Department">
                  <select
                    required
                    value={form.department_id}
                    onChange={(e) => updateForm("department_id", e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Select department</option>
                    {departments.map((department) => (
                      <option key={department.id} value={department.id}>
                        {department.name}
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField label="Salary (local currency)">
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.salary}
                    onChange={(e) => updateForm("salary", e.target.value)}
                    className={inputClass}
                    placeholder="120000"
                  />
                </FormField>

                <FormField label="Joining Date">
                  <input
                    required
                    type="date"
                    value={form.joining_date}
                    onChange={(e) => updateForm("joining_date", e.target.value)}
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Employment Status">
                  <select
                    value={form.employment_status}
                    onChange={(e) =>
                      updateForm("employment_status", e.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="on_leave">On Leave</option>
                  </select>
                </FormField>
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  disabled={saving}
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingEmployee
                      ? "Update Employee"
                      : "Create Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  description,
  icon,
}: {
  label: string;
  value: string | number;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm font-medium text-slate-500">{label}</span>
        <span className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
          {icon}
        </span>
      </div>
      <p className="text-2xl font-bold tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{description}</p>
    </div>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      {children}
    </label>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex h-full min-h-32 items-center justify-center text-center text-sm text-slate-400">
      {message}
    </div>
  );
}
