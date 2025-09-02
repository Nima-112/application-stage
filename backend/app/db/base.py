# Import all the models, so that Base has them before being imported by Alembic
from app.db.base_class import Base  # noqa
from app.models.user import User  # noqa
from app.models.admin import Admin, AdminTask  # noqa
from app.models.recruiter import Recruteur, RecruiterActivity  # noqa
from app.models.candidate import Candidat  # noqa
from app.models.job_offer import JobOffer  # noqa
from app.models.education import Education  # noqa
from app.models.experience import Experience  # noqa
from app.models.skill import Skill, ApplicationSkill  # noqa
from app.models.job_application import JobApplication  # noqa
from app.models.interview import InterviewSession, InterviewQuestion, InterviewAnswer  # noqa