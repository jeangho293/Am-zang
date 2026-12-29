import { useParams } from 'react-router-dom';
import { QueryState } from '../components/QueryState';
import { GymForm } from '../gyms/GymForm';
import { useGym } from '../gyms/gyms';

export function AdminGymScreen() {
  const id = Number(useParams().id);
  return (
    <QueryState query={useGym(id)} notFound="암장을 찾을 수 없습니다.">
      {(gym) => <GymForm key={gym.id} gym={gym} />}
    </QueryState>
  );
}
