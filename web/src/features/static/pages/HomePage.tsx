import { useNavigate } from 'react-router-dom';
import { Text } from '@/shared/components/ui/Text/Text';
import { Button } from '@/shared/components/ui/Button/Button';
import homeBanner from '@/assets/images/home-banner-3.png';
import styles from './HomePage.module.css';

const features = [
    {
        // icon: 'drive_folder_upload',
        title: 'Importe editais',
        description: 'Organize editais e listas de conteúdos.',
        // description: 'Organize editais e listas de conteúdos em um só lugar.',
    },
    {
        // icon: 'edit_note',
        title: 'Organize seus estudos',
        description: 'Adicione tópicos, anotações e checklists.',
        // description: 'Adicione tópicos, registre anotações e estruture seu material.',
    },
    {
        // icon: 'calendar_month',
        title: 'Planeje sua rotina',
        description: 'Crie calendários e ciclos de estudos.',
        // description: 'Crie calendários e ciclos de estudos adaptados à sua rotina.',
    },
    {
        // icon: 'monitoring',
        title: 'Acompanhe seu progresso',
        description: 'Visualize sua evolução.',
        // description: 'Visualize sua evolução e saiba exatamente o que falta estudar.',
    },
];

export const HomePage = () => {
    const navigate = useNavigate();

    return (
        <div className={styles.container}>

            <section className={styles.hero}>
                <div className={styles.heroContent}>

                    <Text as="h1" variant="pageTitle" className={styles.title}>
                        Saiba por onde começar
                        <span className={styles.highlight}>  e onde você parou.</span>
                    </Text>
                    <Text variant="body" className={styles.subtitle}>
                        Plataforma de organização de estudos para quem se prepara para concursos públicos e para o ENEM.
                        Organize seu edital, monte sua rotina e acompanhe o que falta estudar.
                    </Text>
                    {/* <div className={styles.buttons}>
                        <Button variant="primary" onClick={() => navigate('/register')}>
                            Começar agora
                        </Button>
                        <Button variant="secondary" onClick={() => navigate('/register')}>
                            Começar agora
                        </Button>
                    </div> */}

                    <div className={styles.cards}>
                        {features.map((feature) => (
                            <article key={feature.title} className={styles.card}>
                                {/* <span
                                    className={`material-symbols-outlined ${styles.cardIcon}`}
                                    aria-hidden="true"
                                >
                                    {feature.icon}
                                </span> */}
                                <h3 className={styles.cardTitle}>{feature.title}</h3>
                                <p className={styles.cardText}>{feature.description}</p>
                                {/* <p className={styles.cardText}>{feature.description}</p> */}
                            </article>
                        ))}
                    </div>

                    <div className={styles.bannerWrapper}>
                        <img
                            src={homeBanner}
                            alt="Prévia da plataforma OndeEuParei"
                            className={styles.banner}
                        />
                    </div>
                </div>
            </section>

        </div>
    );
};
