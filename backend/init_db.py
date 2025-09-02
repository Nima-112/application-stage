import logging

from app.initial_data import init_db

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def main() -> None:
    logger.info("Initialisation de la base de données")
    init_db()
    logger.info("Base de données initialisée avec succès")


if __name__ == "__main__":
    main()