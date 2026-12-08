import { GameEventDto } from '@sim/shared';
import { DomainError } from '../../shared/domain-error';
import { Company } from '../companies/company.model';
import { EVENT_CATALOG } from './event.catalog';

export class EventEngine {
  generateRandomEvent(): GameEventDto {
    const template = EVENT_CATALOG[Math.floor(Math.random() * EVENT_CATALOG.length)];

    return {
      id: template.id,
      title: template.title,
      description: template.description,
      options: template.options.map(({ id, label, cost, description }) => ({
        id,
        label,
        cost,
        description,
      })),
    };
  }

  resolveEvent(company: Company, optionId: string): void {
    if (company.state !== 'Active') {
      throw new DomainError(400, 'GAME_OVER', 'Гру для цієї компанії вже завершено.');
    }

    if (!company.activeEvent) {
      throw new DomainError(400, 'INVALID_REQUEST', 'Активна випадкова подія відсутня.');
    }

    const template = EVENT_CATALOG.find((evt) => evt.id === company.activeEvent?.id);
    const option = template?.options.find((opt) => opt.id === optionId);

    if (!option) {
      throw new DomainError(400, 'INVALID_REQUEST', 'Обраний варіант рішення не знайдено.');
    }

    if (option.cost > 0 && company.balance < option.cost) {
      throw new DomainError(
        400,
        'INSUFFICIENT_FUNDS',
        `Недостатньо коштів для цього вибору (потрібно $${option.cost}, доступно $${company.balance}). Оберіть інший варіант.`
      );
    }

    company.balance = company.balance - option.cost + option.financialImpact;
    company.reputation = Math.max(0, company.reputation + option.reputationImpact);
    company.productQuality = Math.max(1, company.productQuality + option.productImpact);

    if (option.satisfactionImpact !== 0 && company.employees.length > 0) {
      company.employees = company.employees.map((emp) => ({
        ...emp,
        satisfaction: Math.min(100, Math.max(0, emp.satisfaction + option.satisfactionImpact)),
      }));
    }

    if (company.balance <= 0) {
      company.state = 'Bankrupt';
    }

    company.activeEvent = null;
  }
}
