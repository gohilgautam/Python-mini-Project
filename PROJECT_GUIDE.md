# Campusly | School management project guide

Campusly is a Django project for managing school records. The first working version has a public homepage with a rotating campus and a separate Django admin area. The Class 8A preview uses fixed examples. Adding students in the database will only change the preview after you connect it to a view.

## 1. Run the project on this computer

Open **Command Prompt** in VS Code. If you see `>>>`, type `exit()` first to leave the Python shell. If the server is already running, just open the homepage.

```bat
cd /d D:\Gautam\Python\Demo-Pr
venv\Scripts\activate.bat
python manage.py check
python manage.py runserver 8001
```

In PowerShell, use these commands instead. Calling the virtual environment's Python directly skips activation.

```powershell
Set-Location D:\Gautam\Python\Demo-Pr
.\venv\Scripts\python.exe manage.py check
.\venv\Scripts\python.exe manage.py runserver 8001
```

- [Homepage](http://127.0.0.1:8001/) — click **Rotate view** to change the angle and **Explore campus** to jump to the class preview.
- [Admin](http://127.0.0.1:8001/admin/) — sign in with your Django administrator account.
- [Editable Canva design](https://canva.link/0uqrqbp7epv8bh7) — use this as a design reference. Canva edits do not automatically update Django.

Keep the server terminal open. Press **Ctrl+C** to stop it. Run the remaining commands in an activated Command Prompt in the project folder. You can open a second terminal and repeat the first two Command Prompt commands.

### Manage the admin account

If you have no administrator account, run `python manage.py createsuperuser` and follow the prompts. Password characters stay hidden as you type.

If you forgot the username, run this read-only command.

```bat
python manage.py shell -c "from django.contrib.auth import get_user_model; print(list(get_user_model().objects.filter(is_superuser=True).values_list('username', flat=True)))"
```

To reset a password, replace YOUR_USERNAME with a name from the output.

```bat
python manage.py changepassword YOUR_USERNAME
```

## 2. Find the right file

| What you want to change | File |
| --- | --- |
| Homepage wording, buttons and sample data | [home.html](school/templates/school/home.html) |
| Colors, fonts and mobile layout | [home.css](school/static/school/home.css) |
| Campus geometry, clock tower and rotation | [campus.js](school/static/school/campus.js) |
| Homepage and admin addresses | [config/urls.py](config/urls.py) |
| Data passed to the homepage | [school/views.py](school/views.py) |
| Database tables for the school | [school/models.py](school/models.py) |
| Records available in Django admin | [school/admin.py](school/admin.py) |
| Installed apps and database configuration | [config/settings.py](config/settings.py) |
| Automated checks you write | [school/tests.py](school/tests.py) |

When a visitor opens `/`, Django matches the URL to `home` in the views file. That function renders the HTML template. The browser then loads the CSS and runs the JavaScript that draws the campus.

**First exercise** — change “Your school” in the template, save it and refresh the page. HTML, CSS and JavaScript edits require no database migration.

## 3. Build your first feature — student records

The steps below are a proposed exercise. The current school app has no custom models. Use fictional records during development. Before changing the database, stop the server and save a backup copy of `db.sqlite3` outside the project folder.

**Step 1.** In `school/models.py`, keep the existing import and add this class below it.

```python
class Student(models.Model):
    admission_number = models.CharField(max_length=30, unique=True)
    full_name = models.CharField(max_length=120)
    class_name = models.CharField(max_length=20)

    def __str__(self):
        return f"{self.admission_number} - {self.full_name}"
```

**Step 2.** In `school/admin.py`, keep the existing admin import and add the following code.

```python
from .models import Student


@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ("admission_number", "full_name", "class_name")
    search_fields = ("admission_number", "full_name")
    list_filter = ("class_name",)
```

**Step 3.** Generate the migration, apply it to SQLite and restart the server.

```bat
python manage.py makemigrations school
python manage.py migrate
python manage.py check
python manage.py runserver 8001
```

**Step 4.** Open Admin → School → Students → Add student. Save `S001`, `Demo Student`, `8A`. Search for S001, edit the name and verify that a second record with the same admission number is rejected.

**Step 5.** To display a real class count, replace the contents of `school/views.py` with the following after applying the migration.

```python
from django.shortcuts import render
from .models import Student


def home(request):
    count = Student.objects.filter(class_name="8A").count()
    return render(request, "school/home.html", {"student_count": count})
```

In `home.html`, replace `32 students` with `{{ student_count }} student{{ student_count|pluralize }}`. Update the sample label to indicate which values are examples. Remove the sample attendance card or label it separately so it cannot be mistaken for attendance for the live class. Keep individual student details behind a login.

**Check your work** — with one 8A record, the page should show “1 student”. Add a second 8A student and refresh. It should show “2 students”. Adding a student in 8B should leave that number unchanged.

## 4. Plan the next modules

| Order | Module | How to know it works |
| --- | --- | --- |
| 1 | Classes, teachers and subjects | Assign a teacher and subject to a class. Replace the temporary class name field with a class relationship while preserving existing assignments. |
| 2 | Accounts and permissions | A teacher can access assigned classes only. Students can see only their own records, including when opening a direct URL. |
| 3 | Attendance | Save one entry per student per day and calculate class totals for a selected date. |
| 4 | Timetable | Prevent a teacher or class from being booked twice in one period. |
| 5 | Exams and reports | Validate marks against the maximum and show a report for one student and term. |
| 6 | Fees | Record charges and payments and verify the remaining balance after a partial payment. |

For each feature, add tests in `school/tests.py`, then run `python manage.py test school`. A result of zero tests means no automated cases were discovered. Use `python manage.py check` separately to check Django configuration.

## 5. Troubleshooting

| Symptom | What to do |
| --- | --- |
| Port permission error | Docker previously occupied 8000. Use 8001. If it is also busy, try `python manage.py runserver 8002` and open http://127.0.0.1:8002/. |
| Cannot find manage.py | Return to the project folder and use `dir` to verify that manage.py is listed. |
| No module named django | Activate the existing virtual environment or use the full PowerShell command in section 1. |
| TemplateDoesNotExist | Verify the template path in section 2, then stop and restart Django. |
| Old styles or missing campus | Press Ctrl+F5. Run `python manage.py findstatic school/home.css school/campus.js` to check both file paths. |
| No such table | Run `python manage.py showmigrations`. Apply outstanding migrations with `python manage.py migrate`. |

## 6. Recreate the environment on another computer

The inspected environment reported Python 3.15.2 and Django 5.2.20. To recreate the Django dependency in a fresh copy of the source, open Command Prompt in the folder containing manage.py and run the following with Python installed.

```bat
python -m venv venv
venv\Scripts\activate.bat
python -m pip install Django==5.2.20
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver 8001
```

Include your migration files when copying the source. A fresh database starts empty. Keep database backups, credentials and the virtual environment out of public repositories. The current setup is for local development.
